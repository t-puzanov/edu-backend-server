import type { AppConfig } from "../core/AppConfig";

export default {
    postgres: {
        user: process.env.PG_USER,
        password: process.env.PG_PASSWORD,
        host: process.env.PG_HOST,
        port: Number(process.env.PG_PORT),
        database: process.env.PG_DATABASE,
    },

    smtp: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE,
        auth: process.env.SMTP_USER
            ? {
                  user: process.env.SMTP_USER,
                  pass: process.env.SMTP_PASS,
              }
            : undefined,
    },

    appApiPort: Number(process.env.APP_API_PORT),
};

export const appConfig: AppConfig = {
    authenticationCodeTTL: 5 * 60, // 5 minute

    sessionTokenTTL: 7 * 24 * 60 * 60, // 7 days
};
