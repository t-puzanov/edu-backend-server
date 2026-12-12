import { injectable } from "@needle-di/core";
import { NicknameGenerator } from "../../core/ports/NicknameGenerator";

@injectable()
class NicknameGeneratorImpl extends NicknameGenerator {
    static adjectives = [
        "quick",
        "fuzzy",
        "bold",
        "tiny",
        "wild",
        "cool",
        "bright",
        "lucky",
        "silly",
        "brave",
    ];

    static nouns = [
        "fox",
        "bear",
        "wolf",
        "cat",
        "dog",
        "bird",
        "bee",
        "panda",
        "tiger",
        "rabbit",
        "squirre",
    ];

    override async generateNickname(): Promise<string> {
        const { adjectives, nouns } = NicknameGeneratorImpl;

        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];

        return `${adj}-${noun}`;
    }
}

export { NicknameGeneratorImpl };
