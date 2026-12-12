import { InjectionToken } from "@needle-di/core";

interface AppConfig {
    authenticationCodeTTL: number;

    sessionTokenTTL: number;
}

const AppConfigToken = new InjectionToken<AppConfig>("appConfig");

export { AppConfigToken };

export type { AppConfig };
