CREATE TYPE "public"."agri_water_applicant" AS ENUM('farmer', 'fpo');--> statement-breakpoint
CREATE TABLE "agri_water_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_no" text NOT NULL,
	"applicant" "agri_water_applicant" NOT NULL,
	"fpo_name" text,
	"contact_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"address" text NOT NULL,
	"district" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"requirement" text NOT NULL,
	"status" "request_status" DEFAULT 'submitted' NOT NULL,
	"admin_note" text,
	"reviewed_at" timestamp with time zone,
	"reviewed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agri_water_requests_registration_no_unique" UNIQUE("registration_no")
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "produce_types" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "support_needs" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "meeting_mode" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "invite_accepted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "agri_water_requests" ADD CONSTRAINT "agri_water_requests_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agri_water_requests_status_idx" ON "agri_water_requests" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "agri_water_requests_phone_idx" ON "agri_water_requests" USING btree ("phone");