export interface ParsedParty {
    rawNameTamil: string;
}
export interface ParsedProperty {
    surveyNo: string;
    plotNo: string | null;
    extent: string | null;
    villageName: string | null;
}
export interface ParsedTransaction {
    documentNo: string;
    executionDate: string;
    registrationDate: string;
    natureOfDeed: string | null;
    considerationValue: number | null;
    marketValue: number | null;
    executants: ParsedParty[];
    claimants: ParsedParty[];
    properties: ParsedProperty[];
    pageNumber?: number;
}
export declare function parseEcPdfText(fullText: string): ParsedTransaction[];
