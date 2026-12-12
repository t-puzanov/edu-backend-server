interface Session {
    sessionToken: string;
    userId: string;
    expiredAt: Date;
}

type SessionData = Omit<Session, "sessionToken" | "createdAt">;

export type { Session, SessionData };
