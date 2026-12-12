import type { Session, SessionData } from "../models/Session";

abstract class SessionRepository {
    abstract getByUserId(userId: string): Promise<Session[]>;
    abstract getBySessionToken(sessionToken: string): Promise<Session | null>;
    abstract add(sessionData: SessionData): Promise<Session>;
    abstract setExpiredAt(sessionToken: string, expiredAt: Date): Promise<void>;
    abstract removeBySessionToken(sessionToken: string): Promise<void>;
    abstract removeByUserId(userId: string): Promise<void>;
}

export { SessionRepository };
