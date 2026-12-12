import { inject, injectable } from "@needle-di/core";

import { eq } from "drizzle-orm";

import type { User, UserData } from "../../core/models/User";
import { UserRepository } from "../../core/ports/UserRepository";
import { userTable } from "../db/schemas/User";

import { NotFoundError } from "../../Exceptions";

import { dbToken } from "../db";

class UserMapper {
    public static toDomain(row: typeof userTable.$inferSelect): User {
        return {
            id: row.id,
            name: row.name,
            createdAt: row.createdAt,
        };
    }
}

@injectable()
class UserRepositoryImpl extends UserRepository {
    constructor(private readonly db = inject(dbToken)) {
        super();
    }

    async existsById(id: string): Promise<boolean> {
        const count = await this.db.$count(userTable, eq(userTable.id, id));

        return count > 0;
    }

    async getById(id: string): Promise<User | null> {
        const rows = await this.db.select().from(userTable).where(eq(userTable.id, id)).limit(1);

        const row = rows[0];

        if (!row) {
            return null;
        }

        return UserMapper.toDomain(row);
    }

    async add(userData: UserData): Promise<User> {
        const result = await this.db
            .insert(userTable)
            .values({
                name: userData.name,
            })
            .returning();

        const row = result[0]!;

        return UserMapper.toDomain(row);
    }

    async updateName(id: string, newName: string): Promise<void> {
        const result = await this.db
            .update(userTable)
            .set({ name: newName })
            .where(eq(userTable.id, id));

        if (result.rowCount === 0) {
            throw new NotFoundError("User with such an id was not found.", {
                id: id,
            });
        }
    }

    async delete(id: string): Promise<void> {
        const result = await this.db.delete(userTable).where(eq(userTable.id, id));

        if (result.rowCount === 0) {
            throw new NotFoundError("User with such an id was not found.", {
                id: id,
            });
        }
    }
}

export default UserRepositoryImpl;

export { UserMapper, dbToken };
