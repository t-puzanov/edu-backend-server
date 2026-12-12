import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import type { Nickname } from "../models/UserNickname";

import { AppConfigToken } from "../AppConfig";

import { DateUtil } from "../ports/DateUtil";
import { SessionRepository } from "../ports/SessionRepository";
import { AccountUnitOfWork } from "../ports/AccountUnitOfWork";
import { NicknameGenerator } from "../ports/NicknameGenerator";
import { VerifyAuthenticationCode } from "./VerifyAuthenticationCode";

import { inject, injectable } from "@needle-di/core";

interface Request {
    emailAddress: string;
    authenticationCode: string;
}

type Response = Result<string, "invalidData">;

@injectable()
class SignUpWithEmail implements UseCase<Request, Response> {
    constructor(
        private readonly appConfig = inject(AppConfigToken),
        private readonly accountUnitOfWork = inject(AccountUnitOfWork),
        private readonly verifyAuthenticationCodeUseCase = inject(VerifyAuthenticationCode),
        private readonly nicknameGenerator = inject(NicknameGenerator),
        private readonly dateAndTime = inject(DateUtil),
        private readonly sessionRepository = inject(SessionRepository),
    ) {}

    async execute(request: Request): Promise<Response> {
        const { nicknameGenerator } = this;

        const authenticationCodeIsVerified = await this.verifyAuthenticationCodeUseCase.execute({
            purpose: "signUp",
            sender: "emailSender",
            authenticationCode: request.authenticationCode,
            key: request.emailAddress,
        });

        if (!authenticationCodeIsVerified) {
            return { ok: false, reason: "invalidData" };
        }

        return await this.accountUnitOfWork.execute(async (ports) => {
            const user = await ports.userRepository.add({
                name: null,
            });

            await ports.userEmailRepository.add({
                userId: user.id,
                emailAddress: request.emailAddress,
            });

            await ports.userNicknameRepository.set(
                user.id,
                await nicknameGenerator.generateNickname(),
            );

            const now = this.dateAndTime.now();
            const expiredAt = this.dateAndTime.addSeconds(now, this.appConfig.sessionTokenTTL);

            const session = await this.sessionRepository.add({
                userId: user.id,
                expiredAt: expiredAt,
            });

            return {
                ok: true,
                result: session.sessionToken,
            };
        });
    }
}

export { SignUpWithEmail };

export type { Request, Response };
