import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

export const sessionTable = table("sessions", {
    sessionToken: t.varchar({ length: 128 }).primaryKey(),
    userId: t.uuid().notNull(),
    expiredAt: t.timestamp().notNull(),
    createdAt: t.timestamp().notNull().defaultNow(),
});
