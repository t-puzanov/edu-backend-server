import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

export const userEmailTable = table(
    "user_emails",
    {
        id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
        emailAddress: t.varchar({ length: 256 }).notNull(),
        userId: t.uuid().notNull(),
        createdAt: t.timestamp().notNull().defaultNow(),
    },
    (table) => [t.unique().on(table.emailAddress), t.unique().on(table.userId)],
);
