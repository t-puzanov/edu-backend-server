type Nickname = { prefix: string; suffix: number | null };

interface UserNickname {
    userId: string;
    nickname: Nickname;
}

export type { UserNickname, Nickname };
