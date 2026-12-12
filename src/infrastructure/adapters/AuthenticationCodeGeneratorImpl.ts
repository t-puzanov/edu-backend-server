import { injectable } from "@needle-di/core";

import { AuthenticationCodeGenerator } from "../../core/ports/AuthenticationCodeGenerator";
import crypto from "crypto";

@injectable()
class AuthenticationCodeGeneratorImpl extends AuthenticationCodeGenerator {
    override async generateCode(): Promise<string> {
        return crypto.randomInt(10 ** 7, 10 ** 8 - 1).toString();
    }
}

export { AuthenticationCodeGeneratorImpl };
