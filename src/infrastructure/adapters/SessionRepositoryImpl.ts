import { inject, injectable } from "@needle-di/core";
import { SessionRepository } from "../../core/ports/SessionRepository";

import type { Session, SessionData } from "../../core/models/Session";

import { dbToken } from "../db";
import { sessionTable } from "../db/schemas/Session";

import crypto from "crypto";
import { eq } from "drizzle-orm";
import { NotFoundError } from "../../Exceptions";

class SessionMapper {
    static toDomain(row: typeof sessionTable.$inferSelect): Session {
        return {
            sessionToken: row.sessionToken,
            userId: row.userId,
            expiredAt: row.expiredAt,
        };
    }
}

@injectable()
class SessionRepositoryImpl extends SessionRepository {
    constructor(private readonly db = inject(dbToken)) {
        super();
    }

    private generateSessionToken(): string {
        return crypto.randomBytes(64).toString("base64url");
    }

    override async getBySessionToken(sessionToken: string): Promise<Session | null> {
        const result = await this.db
            .select()
            .from(sessionTable)
            .where(eq(sessionTable.sessionToken, sessionToken));

        const row = result[0];

        if (!row) {
            return null;
        }

        return SessionMapper.toDomain(row);
    }

    override async getByUserId(userId: string): Promise<Session[]> {
        const result = await this.db
            .select()
            .from(sessionTable)
            .where(eq(sessionTable.userId, userId));

        const sessions = result.map(SessionMapper.toDomain);

        return sessions;
    }

    override async add(sessionData: SessionData): Promise<Session> {
        const result = await this.db
            .insert(sessionTable)
            .values({
                sessionToken: this.generateSessionToken(),
                userId: sessionData.userId,
                expiredAt: sessionData.expiredAt,
            })
            .returning();

        const row = result[0]!;

        return SessionMapper.toDomain(row);
    }

    override async setExpiredAt(sessionToken: string, expiredAt: Date): Promise<void> {
        const result = await this.db
            .update(sessionTable)
            .set({ expiredAt })
            .where(eq(sessionTable.sessionToken, sessionToken))
            .returning();

        if (result.length === 0) {
            throw new NotFoundError("Session not found", { sessionToken });
        }
    }

    override async removeBySessionToken(sessionToken: string): Promise<void> {
        await this.db.delete(sessionTable).where(eq(sessionTable.sessionToken, sessionToken));
    }

    override async removeByUserId(userId: string): Promise<void> {
        await this.db.delete(sessionTable).where(eq(sessionTable.userId, userId));
    }
}

export { SessionRepositoryImpl };
