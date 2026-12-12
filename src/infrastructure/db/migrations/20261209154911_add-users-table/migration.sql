CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(256),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
