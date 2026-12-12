import * as z from "zod";

/**
 * Идентификатор пользователя через email.
 * `z.email()` валидирует формат; нормализация (trim/lowercase)
 * выполняется на уровне use case / репозитория при необходимости.
 */
export const emailIdentifierSchema = z.object({
    emailAddress: z.email(),
});

/**
 * Универсальный идентификатор для всех способов аутентификации.
 * union оставлен намеренно — сюда будут добавляться новые схемы
 * (phone и т.п.) без изменения контракта эндпоинтов.
 */
export const identifierSchema = z.union([emailIdentifierSchema]);
