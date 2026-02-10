import { Injectable } from '@nestjs/common';
import { parseEcPdfText, ParsedTransaction } from './ec-parser';

// pdf-parse is CJS; default export is the parse function
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');

@Injectable()
export class ParserService {
  /**
   * Extract raw text from PDF buffer (digitally generated EC PDFs are text-selectable).
   */
  async extractTextFromPdf(buffer: Buffer): Promise<{ text: string; numPages: number }> {
    const data = await pdfParse(buffer);
    return { text: data.text, numPages: data.numpages };
  }

  /**
   * Parse EC PDF buffer into structured transactions.
   */
  async parseEcPdf(buffer: Buffer): Promise<ParsedTransaction[]> {
    const { text } = await this.extractTextFromPdf(buffer);
    return parseEcPdfText(text);
  }
}
