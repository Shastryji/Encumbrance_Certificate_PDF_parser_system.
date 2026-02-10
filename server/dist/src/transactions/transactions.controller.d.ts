import { TransactionsService } from './transactions.service';
export declare class TransactionsController {
    private readonly transactions;
    constructor(transactions: TransactionsService);
    list(surveyNo?: string, buyerName?: string, sellerName?: string, documentNo?: string, houseNo?: string): Promise<{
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
