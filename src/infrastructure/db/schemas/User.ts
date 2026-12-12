import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

export const userTable = table("users", {
    id: t.uuid().primaryKey().defaultRandom(),
    name: t.varchar({ length: 256 }),
    createdAt: t.timestamp().notNull().defaultNow(),
});
