import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";

import { AppConfigToken } from "../AppConfig";

import { DateUtil } from "../ports/DateUtil";
import { SessionRepository } from "../ports/SessionRepository";
import { AccountUnitOfWork } from "../ports/AccountUnitOfWork";
import { NicknameGenerator } from "../ports/NicknameGenerator";
import { VerifyAuthenticationCode } from "./VerifyAuthenticationCode";

import type { UseCaseError } from "../errors";

import { inject, injectable } from "@needle-di/core";

/** Входные данные регистрации. */
interface Request {
    /** Email пользователя. */
    emailAddress: string;
    /** Код подтверждения из письма. */
    authenticationCode: string;
}

/** Результат: токен новой сессии либо доменная ошибка. */
type Response = Result<string, UseCaseError>;

/**
 * Use case регистрации нового пользователя по email с кодом подтверждения.
 *
 * Атомарно создаёт пользователя, привязывает email и nickname через
 * {@link AccountUnitOfWork} (одна транзакция БД). Сессию создаём после
 * коммита: если вставка сессии упадёт, аккаунт останется валидным —
 * пользователь просто повторит вход.
 */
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

    /**
     * {@inheritDoc UseCase.execute}
     *
     * @param request - email и код подтверждения
     * @returns `{ ok: true, result: sessionToken }` либо `{ ok: false, error }`
     */
    async execute(request: Request): Promise<Response> {
        const verification = await this.verifyAuthenticationCodeUseCase.execute({
            purpose: "signUp",
            sender: "emailSender",
            authenticationCode: request.authenticationCode,
            key: request.emailAddress,
        });

        if (!verification.ok) {
            return { ok: false, error: verification.error };
        }

        const nickname = await this.nicknameGenerator.generateNickname();

        // Одна транзакция на user + email + nickname: при конфликте уникальности
        // (гонка двух signUp на один email) изменения откатываются целиком.
        const userId = await this.accountUnitOfWork.execute(async (ports) => {
            const user = await ports.userRepository.add({ name: null });

            await ports.userEmailRepository.add({
                userId: user.id,
                emailAddress: request.emailAddress,
            });

            await ports.userNicknameRepository.set(user.id, nickname);

            return user.id;
        });

        const now = this.dateAndTime.now();
        const expiredAt = this.dateAndTime.addSeconds(now, this.appConfig.sessionTokenTTL);

        const session = await this.sessionRepository.add({
            userId: userId,
            expiredAt: expiredAt,
        });

        return { ok: true, result: session.sessionToken };
    }
}

export { SignUpWithEmail };

export type { Request, Response };
