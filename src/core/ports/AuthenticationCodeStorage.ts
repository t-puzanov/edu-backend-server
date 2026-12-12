type AuthenticationCodeSenderName = "emailSender";

type AuthenticationCodePurpose = "signIn" | "signUp";

interface saveAuthenticationCodeDTO {
    sender: AuthenticationCodeSenderName;
    purpose: AuthenticationCodePurpose;
    key: string;
    value: string;
    ttl: number;
}

interface authenticationCodeKey {
    sender: AuthenticationCodeSenderName;
    purpose: AuthenticationCodePurpose;
    key: string;
}

type getAuthenticationCodeDTO = authenticationCodeKey;

type removeAuthenticationCodeDTO = authenticationCodeKey;

abstract class AuthenticationCodeStorage {
    abstract get(dto: getAuthenticationCodeDTO): Promise<string | null>;
    abstract save(dto: saveAuthenticationCodeDTO): Promise<void>;
    abstract remove(dto: removeAuthenticationCodeDTO): Promise<void>;
}

export { AuthenticationCodeStorage };

export type {
    AuthenticationCodePurpose,
    AuthenticationCodeSenderName,
    getAuthenticationCodeDTO,
    saveAuthenticationCodeDTO,
    removeAuthenticationCodeDTO,
    authenticationCodeKey,
};
