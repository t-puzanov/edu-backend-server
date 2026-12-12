CREATE TABLE "nickname_count" (
	"nicknamePrefix" varchar(128) PRIMARY KEY,
	"count" integer
);
--> statement-breakpoint
CREATE TABLE "user_nicknames" (
	"userId" uuid NOT NULL UNIQUE,
	"prefix" varchar(128) NOT NULL,
	"suffix" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_nicknames_prefix_suffix_unique" UNIQUE("prefix","suffix")
);
