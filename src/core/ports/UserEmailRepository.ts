import type { UserEmail, UserEmailData } from "../models/UserEmail";

abstract class UserEmailRepository {
    abstract exists(emailAddress: string): Promise<boolean>;
    abstract getByUserId(userId: string): Promise<UserEmail | null>;
    abstract getByEmailAddress(emailAddress: string): Promise<UserEmail | null>;
    abstract add(emailData: UserEmailData): Promise<UserEmail>;
    abstract remove(id: number): Promise<void>;
}

export { UserEmailRepository };
