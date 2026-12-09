CREATE TYPE "public"."assignment_status" AS ENUM('pending_caregiver_approval', 'pending_volunteer_acceptance', 'approved', 'rejected', 'cancelled', 'completed');--> statement-breakpoint
CREATE TYPE "public"."assignment_type" AS ENUM('volunteer_claim', 'caregiver_direct');--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "assignment_type" "assignment_type" NOT NULL;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "status" "assignment_status" NOT NULL;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "assigned_by" uuid;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_assigned_by_profiles_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assignments_assigned_by_idx" ON "assignments" USING btree ("assigned_by");--> statement-breakpoint
CREATE INDEX "assignments_status_idx" ON "assignments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "assignments_request_status_idx" ON "assignments" USING btree ("request_id","status");