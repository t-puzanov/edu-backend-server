import { InjectionToken } from "@needle-di/core";

/**
 * Доменные настройки приложения.
 *
 * Инкапсулирует параметры, которые важны для бизнес-логики (ядро),
 * но при этом могут меняться в зависимости от окружения.
 */
interface AppConfig {
    /** Время жизни кода подтверждения в секундах. */
    authenticationCodeTTL: number;

    /** Время жизни токена сессии в секундах. */
    sessionTokenTTL: number;
}

/**
 * DI-токен для внедрения {@link AppConfig} в use cases и адаптеры.
 * Позволяет ядру не зависеть от способа загрузки конфигурации.
 */
const AppConfigToken = new InjectionToken<AppConfig>("appConfig");

export { AppConfigToken };

export type { AppConfig };
