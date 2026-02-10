import { ParserService } from '../parser/parser.service';
import { TransactionsService } from '../transactions/transactions.service';
export declare class UploadController {
    private readonly parser;
    private readonly transactions;
    constructor(parser: ParserService, transactions: TransactionsService);
    upload(file: Express.Multer.File): Promise<{
        success: boolean;
        count: number;
        totalParsed: number;
    }>;
}
