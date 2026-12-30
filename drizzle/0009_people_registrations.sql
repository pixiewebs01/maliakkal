CREATE TYPE "public"."person_role" AS ENUM('employee', 'employer', 'director', 'group4s');--> statement-breakpoint
ALTER TYPE "public"."document_kind" ADD VALUE 'cv';--> statement-breakpoint
ALTER TYPE "public"."document_kind" ADD VALUE 'ward_certificate';--> statement-breakpoint
CREATE TABLE "person_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_no" text NOT NULL,
	"role" "person_role" NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"address" text NOT NULL,
	"district" text NOT NULL,
	"state" text NOT NULL,
	"pincode" text NOT NULL,
	"date_of_birth" text,
	"designation" text,
	"profile" text,
	"ref1_name" text,
	"ref1_phone" text,
	"ref1_relation" text,
	"ref2_name" text,
	"ref2_phone" text,
	"ref2_relation" text,
	"fee_help" boolean DEFAULT false NOT NULL,
	"notes" text,
	"status" "request_status" DEFAULT 'submitted' NOT NULL,
	"admin_note" text,
	"reviewed_at" timestamp with time zone,
	"reviewed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "person_registrations_registration_no_unique" UNIQUE("registration_no")
);
--> statement-breakpoint
ALTER TABLE "church_registrations" ADD COLUMN "father_name" text;--> statement-breakpoint
ALTER TABLE "church_registrations" ADD COLUMN "bishop_house" text;--> statement-breakpoint
ALTER TABLE "church_registrations" ADD COLUMN "fee_help" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "person_id" uuid;--> statement-breakpoint
ALTER TABLE "person_registrations" ADD CONSTRAINT "person_registrations_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "person_registrations_status_idx" ON "person_registrations" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "person_registrations_phone_idx" ON "person_registrations" USING btree ("phone");--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_person_id_person_registrations_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person_registrations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "documents_person_idx" ON "documents" USING btree ("person_id");