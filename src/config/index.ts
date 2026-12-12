import "dotenv/config";

import type { AppConfig } from "../core/AppConfig";

/**
 * Ошибки конфигурации — отдельный класс, чтобы падение при старте
 * было понятным и не путалось с доменными/HTTP ошибками.
 */
export class ConfigurationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ConfigurationError";
    }
}

/**
 * Читает обязательную строковую переменную окружения.
 *
 * @param name - имя переменной окружения
 * @returns значение переменной
 * @throws {ConfigurationError} если переменная отсутствует или пуста
 */
function requiredString(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new ConfigurationError(`Environment variable "${name}" is required but not set.`);
    }

    return value;
}

/**
 * Читает обязательную числовую переменную окружения.
 *
 * @param name - имя переменной окружения
 * @returns числовое значение переменной
 * @throws {ConfigurationError} если значение отсутствует или не является числом
 */
function requiredNumber(name: string): number {
    const raw = requiredString(name);
    const value = Number(raw);

    if (Number.isNaN(value)) {
        throw new ConfigurationError(`Environment variable "${name}" must be a number.`);
    }

    return value;
}

/**
 * Обязательные настройки подключения к PostgreSQL.
 * Валидируются при старте приложения — без них сервер работать не может.
 */
const postgres = {
    user: requiredString("PG_USER"),
    password: process.env.PG_PASSWORD ?? "",
    host: requiredString("PG_HOST"),
    port: requiredNumber("PG_PORT"),
    database: requiredString("PG_DATABASE"),
};

/** Настройки SMTP-сервера для отправки кодов аутентификации. */
const smtp = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    /** Строгое сравнение с "true" — раньше использовалось `=== "TRUE"`, что ломало конфиг. */
    secure: process.env.SMTP_SECURE?.toLowerCase() === "true",
    auth: process.env.SMTP_USER
        ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
          }
        : undefined,
};

/**
 * Конфигурация приложения. Формируется из переменных окружения
 * и валидируется при импорте (fail-fast).
 */
const config = {
    postgres,
    smtp,
    appApiPort: requiredNumber("APP_API_PORT"),
    /** Список разрешённых origin'ов через запятую. Пусто — CORS отключён. */
    corsOrigin: process.env.CORS_ORIGIN,
};

/**
 * Доменные настройки приложения (TTL в секундах).
 * Хранятся вне env, т.к. это бизнес-параметры, а не параметры окружения.
 */
export const appConfig: AppConfig = {
    authenticationCodeTTL: 5 * 60, // 5 минут — время жизни кода подтверждения

    sessionTokenTTL: 7 * 24 * 60 * 60, // 7 дней — время жизни сессии
};

export default config;
