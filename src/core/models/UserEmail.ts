interface UserEmail {
    id: number;
    userId: string;
    emailAddress: string;
    createdAt: Date;
}

type UserEmailData = Omit<UserEmail, "id" | "createdAt">;

export type { UserEmail, UserEmailData };
