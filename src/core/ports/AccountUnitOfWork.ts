import type { UserRepository } from "./UserRepository";
import type { UserEmailRepository } from "./UserEmailRepository";
import type { UserNicknameRepository } from "./UserNicknameRepository";

interface accountUnitOfWorkPorts {
    userRepository: UserRepository;
    userNicknameRepository: UserNicknameRepository;
    userEmailRepository: UserEmailRepository;
}

abstract class AccountUnitOfWork {
    abstract execute<T>(operation: (ports: accountUnitOfWorkPorts) => Promise<T>): Promise<T>;
}

export { AccountUnitOfWork };

export type { accountUnitOfWorkPorts };
