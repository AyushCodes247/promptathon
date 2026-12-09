import {
  pgTable,
  pgEnum,
  uuid,
  timestamp,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { profiles } from "./profiles.schema.js";
import { requests } from "./requests.schema.js";

export const assignmentTypeEnum = pgEnum("assignment_type", [
  "volunteer_claim",
  "caregiver_direct",
]);

export const assignmentStatusEnum = pgEnum("assignment_status", [
  "pending_caregiver_approval",
  "pending_volunteer_acceptance",
  "approved",
  "rejected",
  "cancelled",
  "completed",
]);

export const assignments = pgTable(
  "assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),

    volunteerId: uuid("volunteer_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),

    assignmentType: assignmentTypeEnum("assignment_type").notNull(),

    status: assignmentStatusEnum("status").notNull(),

    assignedBy: uuid("assigned_by").references(() => profiles.id, {
      onDelete: "restrict",
    }),

    approvedBy: uuid("approved_by").references(() => profiles.id, {
      onDelete: "restrict",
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
    index("assignments_request_id_idx").on(table.requestId),

    index("assignments_volunteer_id_idx").on(table.volunteerId),

    index("assignments_approved_by_idx").on(table.approvedBy),

    index("assignments_assigned_by_idx").on(table.assignedBy),

    index("assignments_status_idx").on(table.status),

    // Only one pending or approved assignment per request.
    uniqueIndex("assignments_one_active_per_request_idx")
      .on(table.requestId)
      .where(
        sql`${table.status} IN (
          'pending_caregiver_approval',
          'pending_volunteer_acceptance',
          'approved'
        )`,
      ),

    // Direct assignments must identify their initiating caregiver.
    check(
      "assignments_assignment_type_check",
      sql`(
        (${table.assignmentType} = 'volunteer_claim' AND ${table.assignedBy} IS NULL)
        OR
        (${table.assignmentType} = 'caregiver_direct' AND ${table.assignedBy} IS NOT NULL)
      )`,
    ),
  ],
);

export type Assignment = typeof assignments.$inferSelect;
export type NewAssignment = typeof assignments.$inferInsert;
