import { inject, injectable } from "@needle-di/core";
import { AccountUnitOfWork, type accountUnitOfWorkPorts } from "../../core/ports/AccountUnitOfWork";
import { dbToken } from "../db";
import UserRepositoryImpl from "./UserRepositoryImpl";
import UserEmailRepositoryImpl from "./UserEmailRepositoryImpl";
import { UserNicknameRepositoryImpl } from "./UserNicknameRepositoryImpl";

@injectable()
class AccountUnitOfWorkImpl extends AccountUnitOfWork {
    constructor(private readonly db = inject(dbToken)) {
        super();
    }

    override async execute<T>(
        operation: (ports: accountUnitOfWorkPorts) => Promise<T>,
    ): Promise<T> {
        return await this.db.transaction<T>(async (tx) => {
            return await operation({
                userRepository: new UserRepositoryImpl(tx),
                userEmailRepository: new UserEmailRepositoryImpl(tx),
                userNicknameRepository: new UserNicknameRepositoryImpl(tx),
            });
        });
    }
}

export { AccountUnitOfWorkImpl };
