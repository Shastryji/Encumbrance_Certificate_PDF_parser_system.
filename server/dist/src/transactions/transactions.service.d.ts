import { ParsedTransaction } from '../parser/ec-parser';
import { TranslationService } from '../translation/translation.service';
export interface TransactionFilters {
    surveyNo?: string;
    buyerName?: string;
    sellerName?: string;
    documentNo?: string;
    houseNo?: string;
}
export declare class TransactionsService {
    private readonly translation;
    constructor(translation: TranslationService);
    saveParsedTransactions(parsed: ParsedTransaction[]): Promise<{
        count: number;
    }>;
    findMany(filters: TransactionFilters): Promise<{
        parties: {
            id: string;
            transactionId: string;
            role: "EXECUTANT" | "CLAIMANT";
            rawNameTamil: string;
            translatedNameEnglish: string | null;
        }[];
        properties: {
            id: string;
            transactionId: string;
            surveyNo: string;
            plotNo: string | null;
            extent: string | null;
            villageName: string | null;
        }[];
        documentNo: string;
        id: string;
        executionDate: string;
        registrationDate: string;
        natureOfDeed: string | null;
        marketValue: number | null;
        considerationValue: number | null;
        pageNumber: number | null;
    }[]>;
}
