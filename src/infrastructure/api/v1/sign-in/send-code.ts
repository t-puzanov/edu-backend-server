import type { Handler, Request, Response } from "express";

import * as z from "zod";

import container from "../../../container";

import SendEmailWithAuthenticationCode from "../../../../core/useCases/SendEmailWithAuthenticationCode";
import { authenticationMethodSchema } from "../../../zodSchemas/authentication/authenticationMethod";
import {
    identifierSchema,
    emailIdentifierSchema,
} from "../../../zodSchemas/authentication/identifier";
import { RateLimitedError } from "../../../../Exceptions";

/** Схема тела `POST /api/sign-in/send-code`. */
const requestBodySchema = z.object({
    authenticationMethod: authenticationMethodSchema,
    identifier: identifierSchema,
});

type RequestBody = z.infer<typeof requestBodySchema>;

/**
 * Простейший in-memory rate limiter (скользящее окно).
 *
 * @remarks
 * Дублирует реализацию из sign-up/send-code намеренно просто:
 * при росте проекта вынесите в общий модуль `infrastructure/rateLimit.ts`
 * и подключите Redis-бэкенд для горизонтального масштабирования.
 */
class SlidingWindowRateLimiter {
    private readonly hits = new Map<string, number[]>();

    /**
     * @param limit - максимальное число запросов в окне
     * @param windowMs - размер окна в миллисекундах
     */
    constructor(
        private readonly limit: number,
        private readonly windowMs: number,
    ) {}

    /**
     * Регистрирует запрос и говорит, разрешён ли он.
     *
     * @param key - идентификатор клиента (IP)
     * @returns `true`, если лимит не превышен
     */
    consume(key: string): boolean {
        const now = Date.now();
        const timestamps = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);

        if (timestamps.length >= this.limit) {
            this.hits.set(key, timestamps);
            return false;
        }

        timestamps.push(now);
        this.hits.set(key, timestamps);
        return true;
    }
}

/** Не более 3 отправок кода с одного IP за 10 минут. */
const sendCodeLimiter = new SlidingWindowRateLimiter(3, 10 * 60 * 1000);

/**
 * Отправка кода подтверждения на email для входа.
 *
 * @param body - валидированное тело запроса
 * @param req - Express-запрос (client IP используется для rate limiting)
 * @param res - Express-ответ
 */
async function sendCodeWithEmail(
    body: RequestBody,
    req: Request,
    res: Response,
): Promise<void> {
    const rateLimitKey = req.ip ?? "unknown";

    if (!sendCodeLimiter.consume(rateLimitKey)) {
        throw new RateLimitedError("Too many code requests, try again later");
    }

    const identifier = await emailIdentifierSchema.parseAsync(body.identifier);

    const result = await container.get(SendEmailWithAuthenticationCode).execute({
        emailAddress: identifier.emailAddress,
        purpose: "signIn",
    });

    res.status(result.ok ? 200 : 400).json(result);
}

/**
 * Обработчик `POST /api/sign-in/send-code`.
 *
 * Ошибки Zod и {@link RateLimitedError} обрабатываются централизованным
 * error-handler'ом (422 и 429 соответственно).
 */
export const post: Handler = async (req: Request, res: Response) => {
    const body = await requestBodySchema.parseAsync(req.body);

    switch (body.authenticationMethod) {
        case "email":
            return await sendCodeWithEmail(body, req, res);
    }
};
