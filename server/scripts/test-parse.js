/**
 * Phase 4: Standalone PDF parse test.
 * Run: node scripts/test-parse.js [path/to/file.pdf]
 * If we can't isolate Tamil names and doc numbers from the PDF text, the rest of the project fails.
 */

const fs = require('fs');
const path = require('path');

// eslint-disable-next-line no-unused-vars
function extractWithPdfParse(pdfPath) {
  // Dynamic require so we can run without building (pdf-parse is CJS)
  const pdfParse = require('pdf-parse');
  const dataBuffer = fs.readFileSync(pdfPath);
  return pdfParse(dataBuffer);
}

async function main() {
  const pdfPath =
    process.argv[2] ||
    path.join(__dirname, '..', '..', 'APP_8400001_TXN_418613175_TMPLT_8400004.pdf');

  if (!fs.existsSync(pdfPath)) {
    console.error('PDF not found:', pdfPath);
    process.exit(1);
  }

  console.log('Reading PDF:', pdfPath);
  const pdfParse = require('pdf-parse');
  const dataBuffer = fs.readFileSync(pdfPath);
  const { text, numpages } = await pdfParse(dataBuffer);

  console.log('\n--- PDF meta: pages =', numpages, '---\n');
  console.log('First 2500 chars of raw text:\n');
  console.log(text.slice(0, 2500));

  // --- Regex-based extraction (same logic we'll use in NestJS) ---
  // Document numbers: e.g. 200/2013, 211/2013
  const docNoRe = /\b(\d{2,4}\/\d{4})\b/g;
  const docNos = [...text.matchAll(docNoRe)].map((m) => m[1]);
  const uniqueDocNos = [...new Set(docNos)].slice(0, 15);
  console.log('\n--- Extracted Document Numbers (sample) ---');
  console.log(uniqueDocNos);

  // Tamil script range (simplified: Tamil letters and common marks)
  // Match "1. TamilName" or "2. TamilName" style lines (Executant/Claimant)
  const tamilNameLineRe = /[12]\.\s*([\u0B80-\u0BFF\s\.\-]+?)(?=\s*[-–]|\s*\(|\n|Consideration|Market|Schedule|$)/g;
  const nameMatches = [...text.matchAll(tamilNameLineRe)];
  const tamilNames = nameMatches
    .map((m) => m[1].replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 2);
  console.log('\n--- Extracted Tamil names (sample) ---');
  console.log([...new Set(tamilNames)].slice(0, 20));

  // Survey numbers: (T) Survey No./ ... : 329, 329/1
  const surveyRe = /Survey No[.\s\/\u0B80-\u0BFF]*?:\s*([\d,\s\/]+)/gi;
  const surveyMatches = [...text.matchAll(surveyRe)];
  const surveyNos = surveyMatches.map((m) => m[1].trim()).filter(Boolean);
  console.log('\n--- Extracted Survey numbers (sample) ---');
  console.log([...new Set(surveyNos)].slice(0, 10));

  // Consideration value: ரூ. 3,14,068/- or similar
  const considerationRe = /ரூ\.\s*([\d,]+)\s*\/-/g;
  const values = [...text.matchAll(considerationRe)].map((m) => m[1]);
  console.log('\n--- Consideration values (sample) ---');
  console.log(values.slice(0, 5));

  console.log('\n--- Parse test done. If names and doc numbers appear above, parser is viable. ---');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
