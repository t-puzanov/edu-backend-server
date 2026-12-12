import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import { AppConfigToken } from "../AppConfig";

import { DateUtil } from "../ports/DateUtil";
import { SessionRepository } from "../ports/SessionRepository";
import { UserEmailRepository } from "../ports/UserEmailRepository";
import { VerifyAuthenticationCode } from "./VerifyAuthenticationCode";

import { EmailNotFoundError } from "../errors";
import type { UseCaseError } from "../errors";

import { inject, injectable } from "@needle-di/core";

/** Входные данные входа по email. */
interface Request {
    /** Email пользователя. */
    emailAddress: string;
    /** Код подтверждения из письма. */
    authenticationCode: string;
}

/** Результат: токен новой сессии либо доменная ошибка. */
type Response = Result<string, UseCaseError>;

/**
 * Use case входа существующего пользователя по одноразовому коду на email.
 *
 * Порядок шагов важен: сначала проверяется код (он же удаляется при успехе),
 * затем ищется email — так неверный код не "прощупывает" существование адресов.
 *
 * @remarks
 * Создание сессии выполняется вне транзакции UoW, т.к. это независимая
 * запись в таблицу sessions; при её падении пользователь просто повторит вход.
 */
@injectable()
class SignInWithEmail implements UseCase<Request, Response> {
    constructor(
        private readonly appConfig = inject(AppConfigToken),
        private readonly dateAndTime = inject(DateUtil),
        private readonly sessionRepository = inject(SessionRepository),
        private readonly userEmailRepository = inject(UserEmailRepository),
        private readonly verifyAuthenticationCodeUseCase = inject(VerifyAuthenticationCode),
    ) {}

    /**
     * {@inheritDoc UseCase.execute}
     *
     * @param request - email и код подтверждения
     * @returns `{ ok: true, result: sessionToken }` либо `{ ok: false, error }`
     */
    async execute(request: Request): Promise<Response> {
        const verification = await this.verifyAuthenticationCodeUseCase.execute({
            purpose: "signIn",
            sender: "emailSender",
            authenticationCode: request.authenticationCode,
            key: request.emailAddress,
        });

        if (!verification.ok) {
            return { ok: false, error: verification.error };
        }

        const emailRecord = await this.userEmailRepository.getByEmailAddress(request.emailAddress);

        // Код мог быть выдан до удаления аккаунта — защищаемся явно.
        if (!emailRecord) {
            return { ok: false, error: new EmailNotFoundError() };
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

export type { Request, Response };
