export declare class TranslationService {
    translateTamilToEnglish(tamilText: string): Promise<string | null>;
    translateMany(tamilTexts: string[]): Promise<(string | null)[]>;
}
