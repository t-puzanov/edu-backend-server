abstract class AuthenticationCodeGenerator {
    abstract generateCode(): Promise<string>;
}

export { AuthenticationCodeGenerator };
