import type { Handler, Request, Response } from "express";

import container from "../../../container";
import { authenticate, SESSION_COOKIE_NAME } from "../../../middleware/errorHandler";
import { SessionRepository } from "../../../../core/ports/SessionRepository";

/**
 * `GET /api/me` — профиль текущего пользователя.
 *
 * Демонстрирует подключение middleware аутентификации в файловом роутере:
 * express-file-routing поддерживает массив хендлеров для HTTP-метода.
 * Без валидной cookie-сессии {@link authenticate} отвечает 401.
 */
export const get: Handler[] = [
    authenticate(container),
    async (req: Request, res: Response) => {
        // req.userId гарантированно заполнен после authenticate.
        res.status(200).json({ ok: true, result: { userId: req.userId } });
    },
];

/**
 * `DELETE /api/me` — выход из системы (sign-out).
 *
 * Удаляет текущую сессию из хранилища и очищает cookie. Идемпотентен:
 * повторный вызов без сессии просто получит 401 от middleware.
 */
export const del: Handler[] = [
    authenticate(container),
    async (req: Request, res: Response) => {
        const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

        if (sessionToken) {
            await container.get(SessionRepository).removeBySessionToken(sessionToken);
        }

        res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
        res.status(200).json({ ok: true, result: null });
    },
];
