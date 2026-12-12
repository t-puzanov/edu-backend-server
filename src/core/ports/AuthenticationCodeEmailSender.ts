/**
 * Порт отправки письма с кодом аутентификации.
 * Реализация — SMTP-адаптер (nodemailer) в инфраструктуре.
 */
abstract class AuthenticationCodeEmailSender {
    /**
     * Отправляет код на указанный адрес.
     *
     * @param emailAddress - получатель
     * @param code - одноразовый код подтверждения
     * @throws {ExternalServiceError} при недоступности SMTP-сервера
     */
    abstract send(emailAddress: string, code: string): Promise<void>;
}

export { AuthenticationCodeEmailSender };
