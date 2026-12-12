import type { UseCase } from "./UseCase";
import { AuthenticationCodeStorage } from "../ports/AuthenticationCodeStorage";
import type {
    AuthenticationCodePurpose,
    AuthenticationCodeSenderName,
} from "../ports/AuthenticationCodeStorage";

import { inject, injectable } from "@needle-di/core";

interface Request {
    purpose: AuthenticationCodePurpose;
    sender: AuthenticationCodeSenderName;
    key: string;
    authenticationCode: string;
}

type Response = boolean;

@injectable()
class VerifyAuthenticationCode implements UseCase<Request, Response> {
    constructor(private readonly authenticationCodeStorage = inject(AuthenticationCodeStorage)) {}

    async execute(request: Request): Promise<Response> {
        const dto = {
            purpose: request.purpose,
            sender: request.sender,
            key: request.key,
        };

        const authenticationCode = await this.authenticationCodeStorage.get(dto);

        const result = authenticationCode === request.authenticationCode;

        if (result) {
            await this.authenticationCodeStorage.remove(dto);
        }

        return result;
    }
}

export { VerifyAuthenticationCode };
