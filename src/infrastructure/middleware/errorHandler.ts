import type { Container } from "@needle-di/core";
import type { Handler } from "express";

import { Exception, InternalError } from "../../Exceptions";
import { SessionRepository } from "../../core/ports/SessionRepository";
import type { NextFunction, Request, Response } from "express";

/**
 * Расширение Express-запроса: после {@link authenticate} доступен
 * аутфицированный пользователь.
 */
declare module "express-serve-static-core" {
    interface Request {
        /** Идентификатор пользователя, извлечённый из валидной сессии. */
        userId?: string;
    }
}

/** Имя cookie, в которой хранится токен сессии. */
export const SESSION_COOKIE_NAME = "session_token";

/**
 * Middleware аутентификации по cookie `session_token`.
 *
 * Проверяет существование и непросроченность сессии, после чего
 * кладёт `userId` в запрос. При отсутствии/невалидности сессии
 * отвечает 401 и прекращает обработку.
 *
 * @param container - DI-контейнер для получения {@link SessionRepository}
 * @returns Express middleware
 */
export function authenticate(container: Container): Handler {
    return async (req: Request, res: Response, next: NextFunction) => {
        const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

        if (!sessionToken) {
            res.status(401).json({ error: { code: "auth.unauthorized" } });
            return;
        }

        const sessionRepository = container.get(SessionRepository);
        const session = await sessionRepository.getBySessionToken(sessionToken);

        if (!session || session.expiredAt.getTime() <= Date.now()) {
            res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
            res.status(401).json({ error: { code: "auth.unauthorized" } });
            return;
        }

        req.userId = session.userId;

        next();
    };
}

/**
 * Финальный error-handler Express.
 *
 * Корректно обрабатывает ошибки, выброшенные синхронными и async
 * хендлерами (Express 5 пробрасывает rejected Promise сюда), а также
 * ошибки Zod (`ZodError`) — превращает их в 422 со списком полей.
 *
 * Известные операционные ошибки ({@link Exception}) сериализуются в
 * безопасный JSON; всё прочее логируется и отдаётся как 500 без деталей,
 * чтобы не раскрывать внутренности сервера.
 *
 * @remarks
 * Должен быть зарегистрирован ПОСЛЕ всех роутов. Сигнатура из четырёх
 * параметров обязательна — иначе Express не распознает error-handler.
 *
 * @param _container - DI-контейнер (зарезервирован для логгеров/метрик)
 * @returns Express error-handling middleware
 */
export function errorHandler(_container: Container): Handler {
    return (
        err: unknown,
        _req: Request,
        res: Response,
        _next: NextFunction,
    ): void => {
        // Если ответ уже отправлен (например, ошибка после res.json) — только логируем.
        if (res.headersSent) {
            return;
        }

        if (err instanceof Exception) {
            const body: Record<string, unknown> = {
                error: {
                    code: err.code,
                    ...(err.exposeMessage ? { message: err.message } : {}),
                },
            };

            if (err.exposeMessage && err.details !== undefined) {
                (body.error as Record<string, unknown>).details = err.details;
            }

            res.status(err.statusCode).json(body);
            return;
        }

        // Zod v4 использует name === "ZodError"; проверяем по имени,
        // чтобы не тянуть класс из конкретной версии пакета.
        if (err instanceof Error && err.name === "ZodError") {
            res.status(422).json({
                error: {
                    code: "validation.error",
                    message: "Validation failed",
                },
            });
            return;
        }

        console.error("Unhandled error:", err);

        const fallback = new InternalError();

        res.status(fallback.statusCode).json({
            error: { code: fallback.code },
        });
    };
}
