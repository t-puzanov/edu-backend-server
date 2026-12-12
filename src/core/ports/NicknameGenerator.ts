abstract class NicknameGenerator {
    abstract generateNickname(): Promise<string>;
}

export { NicknameGenerator };
