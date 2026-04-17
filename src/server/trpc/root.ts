import { createTRPCRouter } from "~/server/trpc/trpc";
import { serviceRequestsRouter } from "~/server/trpc/routers/serviceRequests";

export const appRouter = createTRPCRouter({
  serviceRequests: serviceRequestsRouter,
});

export type AppRouter = typeof appRouter;