"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.properties = exports.parties = exports.transactions = exports.partyRoleEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.partyRoleEnum = (0, pg_core_1.pgEnum)('party_role', ['EXECUTANT', 'CLAIMANT']);
exports.transactions = (0, pg_core_1.pgTable)('transactions', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    documentNo: (0, pg_core_1.varchar)('document_no', { length: 64 }).notNull().unique(),
    executionDate: (0, pg_core_1.date)('execution_date').notNull(),
    registrationDate: (0, pg_core_1.date)('registration_date').notNull(),
    natureOfDeed: (0, pg_core_1.varchar)('nature_of_deed', { length: 256 }),
    marketValue: (0, pg_core_1.bigint)('market_value', { mode: 'number' }),
    considerationValue: (0, pg_core_1.bigint)('consideration_value', { mode: 'number' }),
    pageNumber: (0, pg_core_1.bigint)('page_number', { mode: 'number' }),
});
exports.parties = (0, pg_core_1.pgTable)('parties', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    transactionId: (0, pg_core_1.uuid)('transaction_id')
        .notNull()
        .references(() => exports.transactions.id, { onDelete: 'cascade' }),
    role: (0, exports.partyRoleEnum)('role').notNull(),
    rawNameTamil: (0, pg_core_1.text)('raw_name_tamil').notNull(),
    translatedNameEnglish: (0, pg_core_1.text)('translated_name_english'),
});
exports.properties = (0, pg_core_1.pgTable)('properties', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    transactionId: (0, pg_core_1.uuid)('transaction_id')
        .notNull()
        .references(() => exports.transactions.id, { onDelete: 'cascade' }),
    surveyNo: (0, pg_core_1.varchar)('survey_no', { length: 128 }).notNull(),
    plotNo: (0, pg_core_1.varchar)('plot_no', { length: 64 }),
    extent: (0, pg_core_1.varchar)('extent', { length: 128 }),
    villageName: (0, pg_core_1.varchar)('village_name', { length: 256 }),
});
//# sourceMappingURL=schema.js.map