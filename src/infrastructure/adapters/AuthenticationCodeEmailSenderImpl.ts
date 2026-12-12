import { injectable } from "@needle-di/core";
import { AuthenticationCodeEmailSender } from "../../core/ports/AuthenticationCodeEmailSender";
import { smtpTransporter } from "../smtpTransporter";

@injectable()
class AuthenticationCodeEmailSenderImpl extends AuthenticationCodeEmailSender {
    override async send(emailAddress: string, code: string): Promise<void> {
        await smtpTransporter.sendMail({
            from: '"Co-reader team" <team@co-reader.io>',
            to: emailAddress,
            subject: "Your authentification code",
            text: `Code: ${code}`,
        });
    }
}

export { AuthenticationCodeEmailSenderImpl };
