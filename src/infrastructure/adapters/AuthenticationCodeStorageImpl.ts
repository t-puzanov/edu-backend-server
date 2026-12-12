import { inject, injectable, InjectionToken } from "@needle-di/core";
import {
    AuthenticationCodeStorage,
    type authenticationCodeKey,
    type getAuthenticationCodeDTO,
    type removeAuthenticationCodeDTO,
    type saveAuthenticationCodeDTO,
} from "../../core/ports/AuthenticationCodeStorage";

import Keyv from "keyv";

const authenticationCodeStorageKeyvToken = new InjectionToken<Keyv<string>>(
    "authenticationCodeStorageKeyv",
);

@injectable()
class AuthenticationCodeStorageImpl extends AuthenticationCodeStorage {
    constructor(private readonly keyv = inject(authenticationCodeStorageKeyvToken)) {
        super();
    }

    private encode(dto: authenticationCodeKey) {
        return `${dto.sender}.${dto.purpose}.${dto.key}`;
    }

    override async get(dto: getAuthenticationCodeDTO): Promise<string | null> {
        const keyvKey = this.encode({
            key: dto.key,
            purpose: dto.purpose,
            sender: dto.sender,
        });

        const result = await this.keyv.get(keyvKey);

        return result !== undefined ? result : null;
    }

    override async save(dto: saveAuthenticationCodeDTO): Promise<void> {
        const keyvKey = this.encode({
            key: dto.key,
            purpose: dto.purpose,
            sender: dto.sender,
        });

        await this.keyv.set(keyvKey, dto.value, dto.ttl * 1000);
    }

    override async remove(dto: removeAuthenticationCodeDTO): Promise<void> {
        const keyvKey = this.encode(dto);

        await this.keyv.delete(keyvKey);
    }
}

export { AuthenticationCodeStorageImpl, authenticationCodeStorageKeyvToken };
