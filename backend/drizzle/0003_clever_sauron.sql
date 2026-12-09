DROP INDEX "assignments_request_status_idx";--> statement-breakpoint
ALTER TABLE "assignments" DROP CONSTRAINT "assignments_pk";--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
CREATE INDEX "assignments_request_id_idx" ON "assignments" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "assignments_one_active_per_request_idx" ON "assignments" USING btree ("request_id") WHERE "assignments"."status" IN (
          'pending_caregiver_approval',
          'pending_volunteer_acceptance',
          'approved'
        );--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_assignment_type_check" CHECK ((
        ("assignments"."assignment_type" = 'volunteer_claim' AND "assignments"."assigned_by" IS NULL)
        OR
        ("assignments"."assignment_type" = 'caregiver_direct' AND "assignments"."assigned_by" IS NOT NULL)
      ));