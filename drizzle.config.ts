import config from "./src/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
    dialect: "postgresql",
    schema: "./src/infrastructure/db/schemas",
    out: "./src/infrastructure/db/migrations",
    dbCredentials: {
        host: config.postgres.host!,
        port: config.postgres.port!,
        user: config.postgres.user!,
        password: config.postgres.password!,
        database: config.postgres.database!,
        ssl: false,
    },
});
