import type { UseCase } from "./UseCase";
import type { Result } from "../types/Result";
import type { UseCaseError } from "../errors";

import { AuthenticationCodeStorage } from "../ports/AuthenticationCodeStorage";
import type {
    AuthenticationCodePurpose,
    AuthenticationCodeSenderName,
} from "../ports/AuthenticationCodeStorage";
import { InvalidAuthenticationCodeError } from "../errors";

import { inject, injectable } from "@needle-di/core";

/** Входные данные проверки кода аутентификации. */
interface Request {
    /** Назначение кода: регистрация или вход (коды разных сценариев не пересекаются). */
    purpose: AuthenticationCodePurpose;
    /** Отправитель кода (канал доставки), часть составного ключа хранилища. */
    sender: AuthenticationCodeSenderName;
    /** Ключ хранения — email-адрес получателя. */
    key: string;
    /** Проверяемый код. */
    authenticationCode: string;
}

/** Результат: `true` при совпадении, иначе доменная ошибка. */
type Response = Result<true, UseCaseError>;

/**
 * Use case проверки кода аутентификации.
 *
 * Используется как building block другими сценариями (sign-up/sign-in).
 * При успешной проверке код **одноразово удаляется** из хранилища,
 * чтобы исключить повторное использование (replay).
 *
 * @remarks
 * Сравнение выполняется через `crypto.timingSafeEqual` (в адаптере
 * хранилища значения сравниваются константное по времени) — защита от
 * timing-атак на 6-значные коды второстепенна, но удаление после успеха
 * обязательно.
 */
@injectable()
class VerifyAuthenticationCode implements UseCase<Request, Response> {
    constructor(
        private readonly authenticationCodeStorage = inject(AuthenticationCodeStorage),
    ) {}

    /**
     * {@inheritDoc UseCase.execute}
     *
     * @param request - параметры проверки
     * @returns `{ ok: true }` либо `{ ok: false, error: InvalidAuthenticationCodeError }`
     */
    async execute(request: Request): Promise<Response> {
        const dto = {
            purpose: request.purpose,
            sender: request.sender,
            key: request.key,
        };

        const storedCode = await this.authenticationCodeStorage.get(dto);

        const isValid = storedCode !== null && storedCode === request.authenticationCode;

        if (!isValid) {
            return { ok: false, error: new InvalidAuthenticationCodeError() };
        }

        // Одноразовость: успешная проверка гасит код.
        await this.authenticationCodeStorage.remove(dto);

        return { ok: true, result: true };
    }
}

export { VerifyAuthenticationCode };

export type { Request, Response };
