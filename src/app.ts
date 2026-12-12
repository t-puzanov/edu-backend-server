import express from "express";
import { router } from "express-file-routing";
import cookieParser from "cookie-parser";

import path from "node:path";

import config from "./config";
import container from "./infrastructure/container";
import { AppConfigToken } from "./core/AppConfig";

const app = express();

app.use(express.json({ limit: "50kb" }));

app.use(cookieParser());

app.use(
    "/api",
    await router({
        directory: path.join(__dirname, "./infrastructure/api/"),
    }),
);

app.listen({ port: config.appApiPort }, () => {
    console.log(`API is available on port ${config.appApiPort}`);
});
