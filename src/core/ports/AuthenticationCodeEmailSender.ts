abstract class AuthenticationCodeEmailSender {
    abstract send(emailAddress: string, code: string): Promise<void>;
}

export { AuthenticationCodeEmailSender };
