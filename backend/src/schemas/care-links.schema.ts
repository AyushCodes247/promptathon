import {
  pgTable,
  uuid,
  boolean,
  timestamp,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

import { profiles } from "./profiles.schema.js";

export const careLinks = pgTable(
  "care_links",
  {
    elderId: uuid("elder_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    caregiverId: uuid("caregiver_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    approved: boolean("approved").notNull().default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      name: "care_links_pk",
      columns: [table.elderId, table.caregiverId],
    }),

    index("care_links_caregiver_idx").on(table.caregiverId),
  ],
);

export type CareLink = typeof careLinks.$inferSelect;
export type NewCareLink = typeof careLinks.$inferInsert;
