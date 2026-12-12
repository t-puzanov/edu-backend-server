CREATE TABLE "sessions" (
	"sessionToken" varchar(128) PRIMARY KEY,
	"userId" uuid NOT NULL,
	"expiredAt" timestamp NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
