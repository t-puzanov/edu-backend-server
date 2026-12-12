import type { Nickname, UserNickname } from "../models/UserNickname";

abstract class UserNicknameRepository {
    abstract getNickname(userId: string): Promise<UserNickname | null>;
    abstract getUserId(nickname: Nickname): Promise<string | null>;
    abstract set(userId: string, nickname: string): Promise<UserNickname>;
}

export { UserNicknameRepository };
