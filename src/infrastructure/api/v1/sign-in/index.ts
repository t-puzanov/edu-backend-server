import type { Handler, Request, Response } from "express";

import * as z from "zod";

import container from "../../../container";

import { SignInWithEmail } from "../../../../core/useCases/SignInWithEmail";
import { authenticationMethodSchema } from "../../../zodSchemas/authentication/authenticationMethod";
import {
    identifierSchema,
    emailIdentifierSchema,
} from "../../../zodSchemas/authentication/identifier";
import { authenticationCodeSchema } from "../../../zodSchemas/authentication/authenticationCode";
import { AppConfigToken } from "../../../../core/AppConfig";
import { SESSION_COOKIE_NAME } from "../../../middleware/errorHandler";
import { RateLimitedError } from "../../../../Exceptions";

/** Схема тела `POST /api/sign-in`. */
const requestBodySchema = z.object({
    authenticationMethod: authenticationMethodSchema,
    identifier: identifierSchema,
    authenticationCode: authenticationCodeSchema,
});

type RequestBody = z.infer<typeof requestBodySchema>;

/**
 * Скользящее окно для ограничения попыток ввода кода (защита от brute-force).
 *
 * @remarks
 * Та же реализация, что в sign-up/send-code; при росте проекта вынесите
 * в общий модуль и подключите Redis-бэкенд.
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

/** Не более 10 попыток подтвердить код с одного IP за 10 минут. */
const signInLimiter = new SlidingWindowRateLimiter(10, 10 * 60 * 1000);

/**
 * Вход пользователя по email с подтверждением кода.
 *
 * При успехе устанавливает httpOnly-cookie с токеном сессии;
 * при неверном коде — 400 с доменной причиной.
 *
 * @param body - валидированное тело запроса
 * @param req - Express-запрос (client IP для rate limiting)
 * @param res - Express-ответ
 */
async function signInWithEmail(
    body: RequestBody,
    req: Request,
    res: Response,
): Promise<void> {
    const rateLimitKey = req.ip ?? "unknown";

    if (!signInLimiter.consume(rateLimitKey)) {
        throw new RateLimitedError("Too many attempts, try again later");
    }

    const identifier = await emailIdentifierSchema.parseAsync(body.identifier);

    const result = await container.get(SignInWithEmail).execute({
        authenticationCode: body.authenticationCode,
        emailAddress: identifier.emailAddress,
    });

    if (!result.ok) {
        res.status(400).json({ ok: false, reason: result.reason });
        return;
    }

    // В cookie попадает только токен сессии, опции идентичны sign-up.
    res.cookie(SESSION_COOKIE_NAME, result.result, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: container.get(AppConfigToken).sessionTokenTTL * 1000,
        path: "/",
    });

    res.status(200).json({ ok: true, result: null });
}

/**
 * Обработчик `POST /api/sign-in`.
 *
 * Валидирует тело запроса и диспетчеризует по способу аутентификации.
 */
export const post: Handler = async (req: Request, res: Response) => {
    const body = await requestBodySchema.parseAsync(req.body);

    switch (body.authenticationMethod) {
        case "email":
            return await signInWithEmail(body, req, res);
    }
};
