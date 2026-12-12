/**
 * Порт генератора кодов аутентификации.
 * Реализация обязана использовать криптографически стойкий ГПСЧ.
 */
abstract class AuthenticationCodeGenerator {
    /**
     * Генерирует одноразовый числовой код (6 цифр).
     *
     * @returns строковое представление кода
     */
    abstract generateCode(): Promise<string>;
}

export { AuthenticationCodeGenerator };
