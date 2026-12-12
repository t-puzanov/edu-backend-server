import * as z from "zod";

/**
 * Схема кода аутентификации.
 *
 * Код генерируется {@link AuthenticationCodeGeneratorImpl} и представляет
 * собой ровно 6 цифр. Валидируется на границе HTTP, чтобы в use case
 * не попадали заведомо некорректные значения (ускоряет отказ при brute-force).
 */
export const authenticationCodeSchema = z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Authentication code must be exactly 6 digits");
