import { Injectable } from '@nestjs/common';
import { db } from '../db';
import { transactions, parties, properties } from '../db/schema';
import { ParsedTransaction } from '../parser/ec-parser';
import { TranslationService } from '../translation/translation.service';

export interface TransactionFilters {
  surveyNo?: string;
  buyerName?: string;
  sellerName?: string;
  documentNo?: string;
  houseNo?: string;
}

@Injectable()
export class TransactionsService {
  constructor(private readonly translation: TranslationService) {}

  /**
   * Enrich parsed transactions with translated names, then insert into DB.
   * On translation failure, store raw Tamil only (no data loss).
   */
  async saveParsedTransactions(parsed: ParsedTransaction[]): Promise<{ count: number }> {
    let count = 0;
    for (const tx of parsed) {
      const executantNames = tx.executants.map((p) => p.rawNameTamil);
      const claimantNames = tx.claimants.map((p) => p.rawNameTamil);
      const allTamil = [...executantNames, ...claimantNames];
      const translated = await this.translation.translateMany(allTamil);
      let idx = 0;

      const executionDate = tx.executionDate ? new Date(tx.executionDate) : new Date();
      const registrationDate = tx.registrationDate ? new Date(tx.registrationDate) : executionDate;

      const [inserted] = await db
        .insert(transactions)
        .values({
          documentNo: tx.documentNo,
          executionDate: executionDate.toISOString().slice(0, 10),
          registrationDate: registrationDate.toISOString().slice(0, 10),
          natureOfDeed: tx.natureOfDeed,
          marketValue: tx.marketValue ?? null,
          considerationValue: tx.considerationValue ?? null,
          pageNumber: tx.pageNumber ?? null,
        })
        .onConflictDoNothing({ target: [transactions.documentNo] })
        .returning({ id: transactions.id });

      if (!inserted) continue; // duplicate document_no skipped
      const transactionId = inserted.id;

      for (const p of tx.executants) {
        const translatedName = translated[idx++] ?? null;
        await db.insert(parties).values({
          transactionId,
          role: 'EXECUTANT',
          rawNameTamil: p.rawNameTamil,
          translatedNameEnglish: translatedName,
        });
      }
      for (const p of tx.claimants) {
        const translatedName = translated[idx++] ?? null;
        await db.insert(parties).values({
          transactionId,
          role: 'CLAIMANT',
          rawNameTamil: p.rawNameTamil,
          translatedNameEnglish: translatedName,
        });
      }
      for (const prop of tx.properties) {
        await db.insert(properties).values({
          transactionId,
          surveyNo: prop.surveyNo,
          plotNo: prop.plotNo,
          extent: prop.extent,
          villageName: prop.villageName,
        });
      }
      count++;
    }
    return { count };
  }

  /**
   * Query transactions with optional filters (ilike for case-insensitive search).
   */
  async findMany(filters: TransactionFilters) {
    const { surveyNo, buyerName, sellerName, documentNo } = filters;

    // Manual join (no Drizzle relations defined)
    const txList = await db.select().from(transactions);
    const partyList = await db.select().from(parties);
    const propList = await db.select().from(properties);

    const txMap = new Map(txList.map((t) => [t.id, { ...t, parties: [] as typeof partyList, properties: [] as typeof propList }]));
    partyList.forEach((p) => {
      const t = txMap.get(p.transactionId);
      if (t) t.parties.push(p);
    });
    propList.forEach((p) => {
      const t = txMap.get(p.transactionId);
      if (t) t.properties.push(p);
    });

    let result = Array.from(txMap.values());

    if (documentNo) {
      result = result.filter((t) => t.documentNo.toLowerCase().includes(documentNo.toLowerCase()));
    }
    if (surveyNo) {
      result = result.filter((t) =>
        t.properties.some((p) => p.surveyNo.replace(/\s/g, '').includes(surveyNo.replace(/\s/g, ''))),
      );
    }
    if (buyerName) {
      const lower = buyerName.toLowerCase();
      result = result.filter((t) =>
        t.parties.some(
          (p) => p.role === 'CLAIMANT' && (p.translatedNameEnglish?.toLowerCase().includes(lower) || p.rawNameTamil.includes(buyerName)),
        ),
      );
    }
    if (sellerName) {
      const lower = sellerName.toLowerCase();
      result = result.filter((t) =>
        t.parties.some(
          (p) =>
            p.role === 'EXECUTANT' &&
            (p.translatedNameEnglish?.toLowerCase().includes(lower) || p.rawNameTamil.includes(sellerName)),
        ),
      );
    }

    return result;
  }
}
