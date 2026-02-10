/**
 * Encumbrance Certificate PDF parser.
 * Splits raw text into entries by Document No. and extracts:
 * documentNo, dates, nature, executants, claimants, consideration/market value, properties.
 */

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

const DOC_NO_RE = /\b(\d{2,4}\/\d{4})\b/g;
const DATE_RE = /\b(\d{1,2}-(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-\d{4})\b/gi;
const CONSIDERATION_RE = /ரூ\.\s*([\d,]+)\s*\/-/g;
const MARKET_VALUE_RE = /(?:Market Value|சந்ைத மதிப் பு)\s*:\s*ரூ\.\s*([\d,]+)\s*\/-/gi;
const SURVEY_RE = /(?:\(T\)\s*)?Survey No[.\s\/\u0B80-\u0BFF]*?:\s*([\d,\s\/]+)/gi;
const PLOT_RE = /Plot No[.\s\/\u0B80-\u0BFF]*?:\s*(\d+)/gi;
const EXTENT_RE = /(?:Property Extent|விஸ்தீ\s*ர்\s*ணம்)\s*:\s*([\d.]+\s*ச\.?\s*மீட்ட\s*ர்|[\d.]+\s*சதுரமீட்ட\s*ர்)/gi;
const VILLAGE_RE = /Village\s*[&\s\/\u0B80-\u0BFF]*?:\s*([A-Za-z]+(?:,\s*[A-Za-z]+)?)/g;

/** Tamil script + spaces and common punctuation (initials like ஏ.. ) */
const TAMIL_NAME_RE = /([\u0B80-\u0BFF][\u0B80-\u0BFF\s\.\-]*?)(?=\s*[-–]\s*$|\s*\(|\n\s*\d+\.|\n\s*Consideration|\n\s*Market|\n\s*Schedule|$)/g;

function parseIndianNumber(s: string): number {
  return parseInt(s.replace(/,/g, ''), 10) || 0;
}

function extractTamilNamesFromBlock(block: string): string[] {
  const names: string[] = [];
  // Lines like "1. ஏ.. செல்வமுத்துகுமாரசாமி" or "2. வி.. அருணகிரி"
  const lineRe = /[12]\.\s*([\u0B80-\u0BFF][\u0B80-\u0BFF\s\.\-]*?)(?=\s*[-–]|\s*\(|\n|$)/g;
  let m: RegExpExecArray | null;
  while ((m = lineRe.exec(block)) !== null) {
    const n = m[1].replace(/\s+/g, ' ').trim();
    if (n.length > 1) names.push(n);
  }
  return names;
}

/**
 * Split full PDF text into entry blocks by document number.
 * Each block starts at a line like "200/2013" and runs until the next "XXX/YYYY" or end.
 */
function splitIntoEntries(fullText: string): { block: string; documentNo: string }[] {
  const entries: { block: string; documentNo: string }[] = [];
  const docMatches = [...fullText.matchAll(DOC_NO_RE)];
  for (let i = 0; i < docMatches.length; i++) {
    const start = docMatches[i].index!;
    const documentNo = docMatches[i][1];
    const end = i + 1 < docMatches.length ? docMatches[i + 1].index! : fullText.length;
    const block = fullText.slice(start, end);
    entries.push({ block, documentNo });
  }
  return entries;
}

/**
 * Parse one entry block into a structured transaction.
 */
function parseEntryBlock(block: string, documentNo: string): ParsedTransaction {
  const dates = block.match(DATE_RE) || [];
  const executionDate = dates[0] || '';
  const registrationDate = dates[2] || dates[1] || dates[0] || '';

  let considerationValue: number | null = null;
  let marketValue: number | null = null;
  const considerationMatch = [...block.matchAll(CONSIDERATION_RE)][0];
  if (considerationMatch?.[1]) {
    considerationValue = parseIndianNumber(considerationMatch[1]) || null;
  }
  const marketMatch = [...block.matchAll(MARKET_VALUE_RE)];
  if (marketMatch.length) marketValue = parseIndianNumber(marketMatch[0][1]);

  // Nature: line after dates, often "Conveyance Non Metro/UA"
  const natureMatch = block.match(/Conveyance[^\n]+|Sale Deed[^\n]*/i);
  const natureOfDeed = natureMatch ? natureMatch[0].trim().split(/\s/)[0] || null : null;

  // Executants and claimants: Tamil names in numbered list form
  const executants = extractTamilNamesFromBlock(block).map((rawNameTamil) => ({ rawNameTamil }));
  // Heuristic: first block of names after doc/dates/nature = executants; next block = claimants
  // In our PDF, "Name of Executant(s)" comes first, then "Name of Claimant(s)"
  const claimantStart = block.search(/Name of Claimant|எழுதி வாங்கி யவர்|Claimant/);
  const claimantBlock = claimantStart >= 0 ? block.slice(claimantStart) : block;
  const claimantNames = extractTamilNamesFromBlock(claimantBlock);
  const claimants = claimantNames.map((rawNameTamil) => ({ rawNameTamil }));

  // If we got no claimants but have executants, sometimes both are in one block; take last N as claimants
  if (claimants.length === 0 && executants.length > 0) {
    const allNames = extractTamilNamesFromBlock(block);
    const execCount = Math.min(executants.length, Math.max(1, Math.ceil(allNames.length / 2)));
    claimants.splice(0, 0, ...allNames.slice(execCount).map((rawNameTamil) => ({ rawNameTamil })));
  }

  const properties: ParsedProperty[] = [];
  const surveyMatches = [...block.matchAll(SURVEY_RE)];
  const plotMatches = [...block.matchAll(PLOT_RE)];
  const extentMatches = [...block.matchAll(EXTENT_RE)];
  const villageMatches = [...block.matchAll(VILLAGE_RE)];
  const surveyNo = surveyMatches[0]?.[1]?.trim().replace(/\s+/g, ' ') || '';
  const plotNo = plotMatches[0]?.[1]?.trim() || null;
  const extent = extentMatches[0]?.[1]?.trim() || null;
  const villageName = villageMatches[0]?.[1]?.trim() || null;
  if (surveyNo) {
    properties.push({ surveyNo, plotNo, extent, villageName });
  }

  return {
    documentNo,
    executionDate,
    registrationDate,
    natureOfDeed,
    considerationValue,
    marketValue,
    executants,
    claimants,
    properties,
  };
}

/**
 * Parse full EC PDF text into an array of transactions.
 */
export function parseEcPdfText(fullText: string): ParsedTransaction[] {
  const entries = splitIntoEntries(fullText);
  return entries.map(({ block, documentNo }) => parseEntryBlock(block, documentNo));
}
