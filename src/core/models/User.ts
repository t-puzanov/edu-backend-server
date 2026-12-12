interface User {
    id: string;
    createdAt: Date;
    name: string | null;
}

type UserData = Omit<User, "id" | "createdAt">;

export type { User, UserData };
