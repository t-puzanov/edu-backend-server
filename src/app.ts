import express from "express";
import { router } from "express-file-routing";
import cookieParser from "cookie-parser";
import cors from "cors";

import path from "node:path";

import config from "./config";
import container from "./infrastructure/container";
import { errorHandler } from "./infrastructure/middleware/errorHandler";

/**
 * Точка входа HTTP API.
 *
 * Собирает Express-приложение: подключает middleware (CORS, JSON body,
 * cookies), монтирует файловый роутер из `src/infrastructure/api` и
 * регистрирует финальный error-handler.
 *
 * @remarks
 * Порядок middleware важен: error-handler должен быть зарегистрирован
 * ПОСЛЕ роутера, иначе он не будет перехватывать ошибки обработчиков.
 */
const app = express();

// Разрешаем запросы только от перечисленных в CORS_ORIGIN origin'ов.
// Cookie-based auth без CORS блокируется браузером на междоменных запросах.
if (config.corsOrigin) {
    app.use(
        cors({
            origin: config.corsOrigin.split(",").map((origin) => origin.trim()),
            credentials: true,
        }),
    );
}

app.use(express.json({ limit: "50kb" }));

app.use(cookieParser());

app.use(
    "/api",
    await router({
        directory: path.join(import.meta.dir, "./infrastructure/api/"),
    }),
);

// Единая точка обработки ошибок всех хендлеров (включая async).
app.use(errorHandler(container));

app.listen({ port: config.appApiPort }, () => {
    console.log(`API is available on port ${config.appApiPort}`);
});
