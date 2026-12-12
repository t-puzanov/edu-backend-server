import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

export const nicknameCountTable = table("nickname_count", {
    nicknamePrefix: t.varchar({ length: 128 }).primaryKey(),
    count: t.integer(),
});
