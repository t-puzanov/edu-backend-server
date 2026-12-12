import type { User, UserData } from "../models/User";

abstract class UserRepository {
    abstract existsById(id: string): Promise<boolean>;
    abstract getById(id: string): Promise<User | null>;
    abstract add(user: UserData): Promise<User>;
    abstract updateName(id: string, newName: string): Promise<void>;
    abstract delete(id: string): Promise<void>;
}

export { UserRepository };
