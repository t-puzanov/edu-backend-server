import { inject, injectable } from "@needle-di/core";
import { dbToken } from "../db";

import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";

import { UserEmailRepository } from "../../core/ports/UserEmailRepository";
import { userEmailTable } from "../db/schemas/UserEmail";

import type { UserEmail, UserEmailData } from "../../core/models/UserEmail";

import { ConflictError, NotFoundError } from "../../Exceptions";

class UserEmailMapper {
    public static toDomain(row: typeof userEmailTable.$inferSelect): UserEmail {
        return {
            id: row.id,
            userId: row.userId,
            emailAddress: row.emailAddress,
            createdAt: row.createdAt,
        };
    }
}

@injectable()
class UserEmailRepositoryImpl extends UserEmailRepository {
    constructor(private readonly db: NodePgDatabase = inject(dbToken)) {
        super();
    }

    async exists(emailAddress: string): Promise<boolean> {
        const count = await this.db.$count(
            userEmailTable,
            eq(userEmailTable.emailAddress, emailAddress),
        );

        return count > 0;
    }

    async getByUserId(userId: string): Promise<UserEmail | null> {
        const results = await this.db
            .select()
            .from(userEmailTable)
            .where(eq(userEmailTable.userId, userId))
            .limit(1);

        const row = results[0];

        if (!row) {
            return null;
        }

        const email = UserEmailMapper.toDomain(row);

        return email;
    }

    async getByEmailAddress(emailAddress: string): Promise<UserEmail | null> {
        const results = await this.db
            .select()
            .from(userEmailTable)
            .where(eq(userEmailTable.emailAddress, emailAddress));

        const row = results[0];

        if (!row) {
            return null;
        }

        return UserEmailMapper.toDomain(row);
    }

    async add(emailData: UserEmailData): Promise<UserEmail> {
        const results = await this.db
            .insert(userEmailTable)
            .values({
                emailAddress: emailData.emailAddress,
                userId: emailData.userId,
            })
            .returning();

        const row = results[0];

        if (!row) {
            throw new ConflictError("Email address is already in use.", {
                emailAddress: emailData.emailAddress,
            });
        }

        const email = UserEmailMapper.toDomain(row);

        return email;
    }

    async remove(id: number): Promise<void> {
        const results = await this.db
            .delete(userEmailTable)
            .where(eq(userEmailTable.id, id))
            .returning();

        if (results.length === 0) {
            throw new NotFoundError("Email with this id has not been found.", {
                id: id,
            });
        }
    }
}

export default UserEmailRepositoryImpl;

export { UserEmailMapper, dbToken };
