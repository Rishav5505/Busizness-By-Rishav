CREATE TABLE "quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"room_id" integer NOT NULL,
	"title" text NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"lines" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tax_percent" integer DEFAULT 0 NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"valid_until" date,
	"status" text DEFAULT 'draft' NOT NULL,
	"answered_by" text DEFAULT '' NOT NULL,
	"answered_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotes_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"room_id" integer NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"quote" text NOT NULL,
	"approved" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_room_id_unique" UNIQUE("room_id")
);
--> statement-breakpoint
CREATE TABLE "room_posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"room_id" integer NOT NULL,
	"from_client" boolean DEFAULT false NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" serial PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"title" text NOT NULL,
	"client" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"stage" integer DEFAULT 0 NOT NULL,
	"next_step" text DEFAULT '' NOT NULL,
	"due" date,
	"preview_url" text DEFAULT '' NOT NULL,
	"open" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rooms_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "views" (
	"day" date NOT NULL,
	"path" text NOT NULL,
	"n" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "views_day_path_pk" PRIMARY KEY("day","path")
);
--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_posts" ADD CONSTRAINT "room_posts_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "quotes_room" ON "quotes" USING btree ("room_id");--> statement-breakpoint
CREATE INDEX "room_posts_room" ON "room_posts" USING btree ("room_id","created_at");