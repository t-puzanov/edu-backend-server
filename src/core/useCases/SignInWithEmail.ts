import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import { AppConfigToken } from "../AppConfig";

import { DateUtil } from "../ports/DateUtil";
import { SessionRepository } from "../ports/SessionRepository";
import { UserEmailRepository } from "../ports/UserEmailRepository";
import { VerifyAuthenticationCode } from "./VerifyAuthenticationCode";

import { inject, injectable } from "@needle-di/core";

interface Request {
    emailAddress: string;
    authenticationCode: string;
}

type Response = Result<string, "invalidAuthenticationCode" | "invalidEmailAddress">;

@injectable()
class SignInWithEmail implements UseCase<Request, Response> {
    constructor(
        private readonly appConfig = inject(AppConfigToken),
        private readonly dateAndTime = inject(DateUtil),
        private readonly sessionRepository = inject(SessionRepository),
        private readonly userEmailRepository = inject(UserEmailRepository),
        private readonly verifyAuthenticationCodeUseCase = inject(VerifyAuthenticationCode),
    ) {}

    async execute(request: Request): Promise<Response> {
        const authenticationCodeIsVerified = await this.verifyAuthenticationCodeUseCase.execute({
            purpose: "signIn",
            sender: "emailSender",
            authenticationCode: request.authenticationCode,
            key: request.emailAddress,
        });

        if (!authenticationCodeIsVerified) {
            return { ok: false, reason: "invalidAuthenticationCode" };
        }

        const emailRecord = await this.userEmailRepository.getByEmailAddress(request.emailAddress);

        if (!emailRecord) {
            return { ok: false, reason: "invalidEmailAddress" };
        }

        const now = this.dateAndTime.now();
        const expiredAt = this.dateAndTime.addSeconds(now, this.appConfig.sessionTokenTTL);

        const session = await this.sessionRepository.add({
            userId: emailRecord.userId,
            expiredAt: expiredAt,
        });

        return { ok: true, result: session.sessionToken };
    }
}

export { SignInWithEmail };
