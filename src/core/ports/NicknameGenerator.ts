/**
 * Порт генератора читаемых никнеймов (например, "brave-fox").
 * Уникальность по коллизиям обеспечивает UserNicknameRepository (суффиксы).
 */
abstract class NicknameGenerator {
    /**
     * Генерирует никнейм.
     *
     * @returns строковый никнейм без суффикса-счётчика
     */
    abstract generateNickname(): Promise<string>;
}

export { NicknameGenerator };
