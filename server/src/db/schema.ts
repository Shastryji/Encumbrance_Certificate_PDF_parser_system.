import {
  pgTable,
  uuid,
  varchar,
  date,
  text,
  bigint,
  pgEnum,
} from 'drizzle-orm/pg-core';

/**
 * Party role in a transaction: EXECUTANT = Seller, CLAIMANT = Buyer
 */
export const partyRoleEnum = pgEnum('party_role', ['EXECUTANT', 'CLAIMANT']);

/**
 * Main transaction (one row per document in the EC PDF)
 */
export const transactions = pgTable('transactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  documentNo: varchar('document_no', { length: 64 }).notNull().unique(),
  executionDate: date('execution_date').notNull(),
  registrationDate: date('registration_date').notNull(),
  natureOfDeed: varchar('nature_of_deed', { length: 256 }),
  marketValue: bigint('market_value', { mode: 'number' }),
  considerationValue: bigint('consideration_value', { mode: 'number' }),
  /** Optional: page number in PDF for UI scroll */
  pageNumber: bigint('page_number', { mode: 'number' }),
});

/**
 * Parties (sellers/executants and buyers/claimants) linked to a transaction
 */
export const parties = pgTable('parties', {
  id: uuid('id').primaryKey().defaultRandom(),
  transactionId: uuid('transaction_id')
    .notNull()
    .references(() => transactions.id, { onDelete: 'cascade' }),
  role: partyRoleEnum('role').notNull(),
  rawNameTamil: text('raw_name_tamil').notNull(),
  translatedNameEnglish: text('translated_name_english'),
});

/**
 * Properties linked to a transaction (survey no, plot, extent, village)
 */
export const properties = pgTable('properties', {
  id: uuid('id').primaryKey().defaultRandom(),
  transactionId: uuid('transaction_id')
    .notNull()
    .references(() => transactions.id, { onDelete: 'cascade' }),
  surveyNo: varchar('survey_no', { length: 128 }).notNull(),
  plotNo: varchar('plot_no', { length: 64 }),
  extent: varchar('extent', { length: 128 }),
  villageName: varchar('village_name', { length: 256 }),
});

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type Party = typeof parties.$inferSelect;
export type NewParty = typeof parties.$inferInsert;
export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
