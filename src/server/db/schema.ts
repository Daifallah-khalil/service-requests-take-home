import { pgTable, pgEnum, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["customer", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: userRole("role").notNull().default("customer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const serviceRequests = pgTable("service_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  reference: text("reference").notNull().unique(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => users.id),
  type: text("type", {
    enum: ["outage", "billing", "start_service", "stop_service", "other"],
  }).notNull(),
  priority: text("priority", {
    enum: ["low", "medium", "high"],
  }).notNull(),
  description: text("description").notNull(),
  status: text("status", {
    enum: ["submitted", "in_progress", "resolved", "rejected", "closed"],
  })
    .notNull()
    .default("submitted"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const serviceRequestEvents = pgTable("service_request_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => serviceRequests.id),
  actorId: uuid("actor_id")
    .notNull()
    .references(() => users.id),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  at: timestamp("at").defaultNow().notNull(),
});

export const serviceRequestComments = pgTable("service_request_comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => serviceRequests.id),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id),
  visibility: text("visibility", {
    enum: ["public", "internal"],
  }).notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

