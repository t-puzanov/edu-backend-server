import config from "../../config";
import { InjectionToken } from "@needle-di/core";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";

export const dbToken = new InjectionToken<NodePgDatabase>("DB");

export const db = drizzle({
    connection: {
        host: config.postgres.host,
        port: config.postgres.port,
        user: config.postgres.user,
        password: config.postgres.password,
        database: config.postgres.database,
    },
});

export function isUniqueViolationError(error: unknown): boolean {
    if (!error || typeof error !== "object") {
        return false;
    }

    const code =
        (error as { code?: string }).code ?? (error as { cause?: { code?: string } }).cause?.code;

    return code === "23505";
}
