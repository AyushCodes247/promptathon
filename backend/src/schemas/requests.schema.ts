import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { profiles } from "./profiles.schema.js";

export const requestStatusEnum = pgEnum("request_status", [
  "pending",
  "approved",
  "cancelled",
  "completed",
]);

export const requests = pgTable(
  "requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    elderId: uuid("elder_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),

    taskType: varchar("task_type", { length: 80 }).notNull(),

    area: varchar("area", { length: 160 }).notNull(),

    privateAddress: text("private_address").notNull(),

    status: requestStatusEnum("status").notNull().default("pending"),

    approvedBy: uuid("approved_by").references(() => profiles.id, {
      onDelete: "set null",
    }),

    approvedAt: timestamp("approved_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("requests_elder_id_idx").on(table.elderId),

    index("requests_status_idx").on(table.status),

    index("requests_created_at_idx").on(table.createdAt),

    index("requests_approved_by_idx").on(table.approvedBy),
  ],
);

export type Request = typeof requests.$inferSelect;
export type NewRequest = typeof requests.$inferInsert;
