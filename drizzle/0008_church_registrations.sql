CREATE TYPE "public"."church_need" AS ENUM('power', 'water', 'both');--> statement-breakpoint
CREATE TABLE "church_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_no" text NOT NULL,
	"church_name" text NOT NULL,
	"contact_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"address" text NOT NULL,
	"district" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"need" "church_need" NOT NULL,
	"notes" text,
	"status" "request_status" DEFAULT 'submitted' NOT NULL,
	"admin_note" text,
	"reviewed_at" timestamp with time zone,
	"reviewed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "church_registrations_registration_no_unique" UNIQUE("registration_no")
);
--> statement-breakpoint
ALTER TABLE "church_registrations" ADD CONSTRAINT "church_registrations_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "church_registrations_status_idx" ON "church_registrations" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "church_registrations_phone_idx" ON "church_registrations" USING btree ("phone");