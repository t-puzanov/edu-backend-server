import { ErrorCodes } from "../../Exceptions";

/**
 * Базовая доменная ошибка use case.
 *
 * В отличие от HTTP-{@link Exception} живёт в ядре и не знает про транспорт:
 * слой API маппит `code` в HTTP-статус. Наследуется от `Error`, чтобы
 * иметь stack trace и `name` для отладки, но возвращается через `Result`,
 * а не выбрасывается.
 */
abstract class UseCaseError extends Error {
    /** Машинно-читаемый код ошибки (стабильный контракт API). */
    abstract readonly code: string;

    protected constructor(message: string) {
        super(message);
        this.name = new.target.name;
    }
}

/** Код подтверждения не найден в хранилище или не совпал. */
class InvalidAuthenticationCodeError extends UseCaseError {
    readonly code = ErrorCodes.UNAUTHORIZED;

    constructor() {
        super("Authentication code is invalid or expired");
    }
}

/** Email не зарегистрирован (для сценария signIn). */
class EmailNotFoundError extends UseCaseError {
    readonly code = ErrorCodes.NOT_FOUND;

    constructor() {
        super("Email address is not registered");
    }
}

/** Email уже занят другим пользователем (для сценария signUp). */
class EmailAlreadyUsedError extends UseCaseError {
    readonly code = ErrorCodes.CONFLICT;

    constructor() {
        super("Email address is already in use");
    }
}

/** Пользователь с таким идентификатором не существует. */
class UserNotFoundError extends UseCaseError {
    readonly code = ErrorCodes.NOT_FOUND;

    constructor() {
        super("User not found");
    }
}

export {
    UseCaseError,
    InvalidAuthenticationCodeError,
    EmailNotFoundError,
    EmailAlreadyUsedError,
    UserNotFoundError,
};
