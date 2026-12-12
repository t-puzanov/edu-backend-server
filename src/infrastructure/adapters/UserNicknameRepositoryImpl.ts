import { inject, injectable } from "@needle-di/core";

import { UserNicknameRepository } from "../../core/ports/UserNicknameRepository";

import { dbToken } from "../db";
import type { Nickname, UserNickname } from "../../core/models/UserNickname";
import { userNicknameTable } from "../db/schemas/UserNickname";
import { nicknameCountTable } from "../db/schemas/NicknameCount";
import { eq, and, isNull, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { ForbiddenError } from "../../Exceptions";

class UserNicknameMapper {
    static toDomain(row: typeof userNicknameTable.$inferSelect): UserNickname {
        return {
            userId: row.userId,
            nickname: { prefix: row.prefix, suffix: row.suffix },
        };
    }
}

@injectable()
class UserNicknameRepositoryImpl extends UserNicknameRepository {
    constructor(private readonly db = inject(dbToken)) {
        super();
    }

    override async getNickname(userId: string): Promise<UserNickname | null> {
        const result = await this.db
            .select()
            .from(userNicknameTable)
            .where(eq(userNicknameTable.userId, userId));

        const row = result[0];

        if (!row) {
            return null;
        }

        return UserNicknameMapper.toDomain(row);
    }

    override async getUserId(nickname: Nickname): Promise<string | null> {
        const suffixCondition =
            nickname.suffix === null
                ? isNull(userNicknameTable.suffix)
                : eq(userNicknameTable.suffix, nickname.suffix);

        const result = await this.db
            .select()
            .from(userNicknameTable)
            .where(and(eq(userNicknameTable.prefix, nickname.prefix), suffixCondition));

        const row = result[0];

        if (!row) {
            return null;
        }

        return row.userId;
    }

    override async set(userId: string, nicknamePrefix: string): Promise<UserNickname> {
        return await this.db.transaction(async (tx) => {
            const suffix = await this.getSuffix(tx, nicknamePrefix);

            const result = await tx
                .update(userNicknameTable)
                .set({ prefix: nicknamePrefix, suffix })
                .where(eq(userNicknameTable.userId, userId))
                .returning({ userId: userNicknameTable.userId });

            if (result.length === 0) {
                await tx
                    .insert(userNicknameTable)
                    .values({ userId, prefix: nicknamePrefix, suffix });
            }

            const userNickname = {
                userId,
                nickname: {
                    prefix: nicknamePrefix,
                    suffix,
                },
            };

            return userNickname;
        });
    }

    private async getSuffix(db: NodePgDatabase, nicknamePrefix: string) {
        return await db.transaction(async (tx) => {
            const result = await tx
                .update(nicknameCountTable)
                .set({ count: sql`${nicknameCountTable.count} + 1` })
                .where(eq(nicknameCountTable.nicknamePrefix, nicknamePrefix))
                .returning({ count: nicknameCountTable.count });

            let suffix = result[0]?.count;

            if (suffix === null) {
                throw new ForbiddenError("Nickname is reserved by another user.", {
                    details: { nicknamePrefix: nicknamePrefix },
                });
            }

            if (suffix === undefined) {
                await tx.insert(nicknameCountTable).values({ nicknamePrefix, count: 1 });

                suffix = 1;
            }

            return suffix;
        });
    }
}

export { UserNicknameRepositoryImpl };
