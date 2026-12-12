import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import { AuthenticationCodeGenerator } from "../ports/AuthenticationCodeGenerator";
import { AuthenticationCodeEmailSender } from "../ports/AuthenticationCodeEmailSender";
import { AuthenticationCodeStorage } from "../ports/AuthenticationCodeStorage";
import type { AuthenticationCodePurpose } from "../ports/AuthenticationCodeStorage";

import { AppConfigToken } from "../AppConfig";

import { inject, injectable } from "@needle-di/core";
import { UserEmailRepository } from "../ports/UserEmailRepository";

interface Request {
    purpose: AuthenticationCodePurpose;
    emailAddress: string;
}

type Response = Result<null, "emailAlreadyUsed" | "emailNotFound">;

@injectable()
class SendEmailWithAuthenticationCode implements UseCase<Request, Response> {
    constructor(
        private readonly appConfig = inject(AppConfigToken),
        private readonly userEmailRepository = inject(UserEmailRepository),
        private readonly authenticationCodeGenerator = inject(AuthenticationCodeGenerator),
        private readonly authenticationCodeEmailSender = inject(AuthenticationCodeEmailSender),
        private readonly authenticationCodeStorage = inject(AuthenticationCodeStorage),
    ) {}

    async execute(request: Request): Promise<Response> {
        const isExists = await this.userEmailRepository.exists(request.emailAddress);

        if (isExists && request.purpose === "signUp") {
            return { ok: false, reason: "emailAlreadyUsed" };
        }

        if (!isExists && request.purpose === "signIn") {
            return { ok: false, reason: "emailNotFound" };
        }

        const authenticationCode = await this.authenticationCodeGenerator.generateCode();

        await this.authenticationCodeEmailSender.send(request.emailAddress, authenticationCode);

        await this.authenticationCodeStorage.save({
            sender: "emailSender",
            purpose: request.purpose,
            key: request.emailAddress,
            value: authenticationCode,
            ttl: this.appConfig.authenticationCodeTTL,
        });

        return { ok: true, result: null };
    }
}

export default SendEmailWithAuthenticationCode;

export type { Request, Response };
