import { ParsedTransaction } from './ec-parser';
export declare class ParserService {
    extractTextFromPdf(buffer: Buffer): Promise<{
        text: string;
        numPages: number;
    }>;
    parseEcPdf(buffer: Buffer): Promise<ParsedTransaction[]>;
}
