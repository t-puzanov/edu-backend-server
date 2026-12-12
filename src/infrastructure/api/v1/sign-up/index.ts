import type { Handler, Request, Response } from "express";

import * as z from "zod";

import container from "../../../container";

import { SignUpWithEmail } from "../../../../core/useCases/SignUpWithEmail";
import { authenticationMethodSchema } from "../../../zodSchemas/authentication/authenticationMethod";
import {
    emailIdentifierSchema,
    identifierSchema,
} from "../../../zodSchemas/authentication/identifier";
import { authenticationCodeSchema } from "../../../zodSchemas/authentication/authenticationCode";
import { AppConfigToken } from "../../../../core/AppConfig";
import { SESSION_COOKIE_NAME } from "../../../middleware/errorHandler";

/**
 * Схема тела `POST /api/sign-up`.
 * Код аутентификации валидируется как ровно 6 цифр — это отсекает
 * заведомо мусорные значения ещё до обращения к хранилищу кодов.
 */
const requestBodySchema = z.object({
    authenticationMethod: authenticationMethodSchema,
    identifier: identifierSchema,
    authenticationCode: authenticationCodeSchema,
});

type RequestBody = z.infer<typeof requestBodySchema>;

/**
 * Регистрация пользователя по email с подтверждением кода.
 *
 * При успехе устанавливает httpOnly-cookie с токеном сессии и отвечает
 * `{ ok: true, result: null }`; при неверном коде — 400 с доменной причиной.
 *
 * @param body - валидированное тело запроса
 * @param _req - Express-запрос (зарезервирован: IP для future rate limiting)
 * @param res - Express-ответ
 */
async function signUpWithEmail(
    body: RequestBody,
    _req: Request,
    res: Response,
): Promise<void> {
    const identifier = await emailIdentifierSchema.parseAsync(body.identifier);

    const result = await container.get(SignUpWithEmail).execute({
        authenticationCode: body.authenticationCode,
        emailAddress: identifier.emailAddress,
    });

    if (!result.ok) {
        res.status(400).json({ ok: false, reason: result.reason });
        return;
    }

    // ВАЖНО: в cookie попадает ТОЛЬКО токен сессии (result.result),
    // а не весь объект Result (как было раньше — туда сериализовался
    // JSON вида {"ok":true,"result":"..."} и авторизация ломалась).
    res.cookie(SESSION_COOKIE_NAME, result.result, {
        httpOnly: true,
        // secure включаем только за HTTPS: на локальной http-разработке
        // браузер иначе молча отбросит cookie.
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: container.get(AppConfigToken).sessionTokenTTL * 1000,
        path: "/",
    });

    res.status(200).json({ ok: true, result: null });
}

/**
 * Обработчик `POST /api/sign-up`.
 *
 * Валидирует тело запроса (ошибки Zod пробрасываются в error-handler → 422)
 * и диспетчеризует по выбранному способу аутентификации.
 */
export const post: Handler = async (req: Request, res: Response) => {
    const body = await requestBodySchema.parseAsync(req.body);

    switch (body.authenticationMethod) {
        case "email":
            return await signUpWithEmail(body, req, res);
    }
};
