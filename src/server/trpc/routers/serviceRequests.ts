import { z } from "zod";
import { eq, and, desc, inArray } from "drizzle-orm"; // Added inArray
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, customerProcedure, adminProcedure } from "../trpc";
import { serviceRequests, serviceRequestEvents, serviceRequestComments } from "../../db/schema";
import { canTransition } from "~/lib/transitions";

export const serviceRequestsRouter = createTRPCRouter({
  // Customer: create a new request
  create: customerProcedure
    .input(
      z.object({
        type: z.enum(["outage", "billing", "start_service", "stop_service", "other"]),
        priority: z.enum(["low", "medium", "high"]),
        description: z.string().min(10).max(2000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const reference = "REQ-" + Date.now();
      const [request] = await ctx.db
        .insert(serviceRequests)
        .values({
          reference,
          customerId: ctx.session.user.id,
          type: input.type,
          priority: input.priority,
          description: input.description,
          status: "submitted",
        })
        .returning();

      if (!request) throw new Error("Failed to create service request");

      await ctx.db.insert(serviceRequestEvents).values({
        requestId: request.id,
        actorId: ctx.session.user.id,
        fromStatus: null,
        toStatus: "submitted",
      });

      return request;
    }),

  // UPDATED: Customer list their own requests with public comments
  listMine: customerProcedure.query(async ({ ctx }) => {
    const userRequests = await ctx.db
      .select()
      .from(serviceRequests)
      .where(eq(serviceRequests.customerId, ctx.session.user.id))
      .orderBy(desc(serviceRequests.createdAt));

    if (userRequests.length === 0) return [];

    const requestIds = userRequests.map((r) => r.id);

    // Fetch only PUBLIC comments
    const publicComments = await ctx.db
      .select()
      .from(serviceRequestComments)
      .where(
        and(
          inArray(serviceRequestComments.requestId, requestIds),
          eq(serviceRequestComments.visibility, "public")
        )
      );

    // Merge comments into the requests
    return userRequests.map((req) => ({
      ...req,
      comments: publicComments.filter((c) => c.requestId === req.id),
    }));
  }),

  // Customer: get one specific request
  getMine: customerProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .select()
        .from(serviceRequests)
        .where(
          and(
            eq(serviceRequests.id, input.id),
            eq(serviceRequests.customerId, ctx.session.user.id)
          )
        );

      if (!request) throw new TRPCError({ code: "NOT_FOUND" });

      const comments = await ctx.db
        .select()
        .from(serviceRequestComments)
        .where(
          and(
            eq(serviceRequestComments.requestId, input.id),
            eq(serviceRequestComments.visibility, "public")
          )
        );

      return { ...request, comments };
    }),

  // Admin: list all requests
  listAll: adminProcedure
    .input(
      z.object({
        status: z.enum(["submitted", "in_progress", "resolved", "rejected", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];
      if (input.status) conditions.push(eq(serviceRequests.status, input.status));
      if (input.priority) conditions.push(eq(serviceRequests.priority, input.priority));

      return ctx.db
        .select()
        .from(serviceRequests)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(desc(serviceRequests.createdAt));
    }),

  // Admin: get full detail
  getOne: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .select()
        .from(serviceRequests)
        .where(eq(serviceRequests.id, input.id));

      if (!request) throw new TRPCError({ code: "NOT_FOUND" });

      const comments = await ctx.db
        .select()
        .from(serviceRequestComments)
        .where(eq(serviceRequestComments.requestId, input.id));

      const events = await ctx.db
        .select()
        .from(serviceRequestEvents)
        .where(eq(serviceRequestEvents.requestId, input.id));

      return { ...request, comments, events };
    }),

  // Admin: update status
  updateStatus: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        newStatus: z.enum(["in_progress", "resolved", "rejected", "closed"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .select()
        .from(serviceRequests)
        .where(eq(serviceRequests.id, input.id));

      if (!request) throw new TRPCError({ code: "NOT_FOUND" });

      if (!canTransition(request.status as any, input.newStatus)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Cannot transition from ${request.status} to ${input.newStatus}`,
        });
      }

      await ctx.db
        .update(serviceRequests)
        .set({ status: input.newStatus, updatedAt: new Date() })
        .where(eq(serviceRequests.id, input.id));

      await ctx.db.insert(serviceRequestEvents).values({
        requestId: input.id,
        actorId: ctx.session.user.id,
        fromStatus: request.status,
        toStatus: input.newStatus,
      });

      return { success: true };
    }),

  // Admin: add a comment
  addComment: adminProcedure
    .input(
      z.object({
        requestId: z.string().uuid(),
        body: z.string().min(1).max(2000),
        visibility: z.enum(["public", "internal"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [comment] = await ctx.db
        .insert(serviceRequestComments)
        .values({
          requestId: input.requestId,
          authorId: ctx.session.user.id,
          body: input.body,
          visibility: input.visibility,
        })
        .returning();

      return comment;
    }),
});