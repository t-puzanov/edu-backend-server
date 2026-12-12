import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import { AuthenticationCodeGenerator } from "../ports/AuthenticationCodeGenerator";
import { AuthenticationCodeEmailSender } from "../ports/AuthenticationCodeEmailSender";
import { AuthenticationCodeStorage } from "../ports/AuthenticationCodeStorage";
import type { AuthenticationCodePurpose } from "../ports/AuthenticationCodeStorage";
import { UserEmailRepository } from "../ports/UserEmailRepository";

import { EmailAlreadyUsedError, EmailNotFoundError } from "../errors";
import type { UseCaseError } from "../errors";

import { AppConfigToken } from "../AppConfig";

import { inject, injectable } from "@needle-di/core";

/** Входные данные отправки кода. */
interface Request {
    /** Сценарий, для которого отправляется код (signUp/signIn). */
    purpose: AuthenticationCodePurpose;
    /** Адрес получателя (уже валидирован на границе HTTP). */
    emailAddress: string;
}

/** Результат: `null` при успехе либо доменная ошибка. */
type Response = Result<null, UseCaseError>;

/**
 * Use case генерации и отправки кода аутентификации на email.
 *
 * Инкапсулирует бизнес-правила:
 * - для signUp нельзя отправить код на уже занятый email;
 * - для signIn нельзя отправить код на незарегистрированный email.
 *
 * @remarks
 * Проверка существования email и запись кода не обёрнуты в транзакцию —
 * это допустимо, т.к. код хранится во временном хранилище (Keyv) с TTL,
 * а гонка между send-code и verify перекрывается повторной отправкой.
 */
@injectable()
class SendEmailWithAuthenticationCode implements UseCase<Request, Response> {
    constructor(
        private readonly appConfig = inject(AppConfigToken),
        private readonly userEmailRepository = inject(UserEmailRepository),
        private readonly authenticationCodeGenerator = inject(AuthenticationCodeGenerator),
        private readonly authenticationCodeEmailSender = inject(AuthenticationCodeEmailSender),
        private readonly authenticationCodeStorage = inject(AuthenticationCodeStorage),
    ) {}

    /**
     * {@inheritDoc UseCase.execute}
     *
     * @param request - назначение и адрес получателя
     * @returns `{ ok: true, result: null }` либо `{ ok: false, error }` с
     * {@link EmailAlreadyUsedError} / {@link EmailNotFoundError}
     */
    async execute(request: Request): Promise<Response> {
        const isExists = await this.userEmailRepository.exists(request.emailAddress);

        if (isExists && request.purpose === "signUp") {
            return { ok: false, error: new EmailAlreadyUsedError() };
        }

        if (!isExists && request.purpose === "signIn") {
            return { ok: false, error: new EmailNotFoundError() };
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
