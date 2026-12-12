import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

export const userNicknameTable = table(
    "user_nicknames",
    {
        userId: t.uuid().notNull(),
        prefix: t.varchar({ length: 128 }).notNull(),
        suffix: t.integer(),
        createdAt: t.timestamp().notNull().defaultNow(),
    },
    (table) => [t.unique().on(table.userId), t.unique().on(table.prefix, table.suffix)],
);
