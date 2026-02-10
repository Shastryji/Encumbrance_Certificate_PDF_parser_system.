"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("../db");
const schema_1 = require("../db/schema");
const translation_service_1 = require("../translation/translation.service");
let TransactionsService = class TransactionsService {
    constructor(translation) {
        this.translation = translation;
    }
    async saveParsedTransactions(parsed) {
        let count = 0;
        for (const tx of parsed) {
            const executantNames = tx.executants.map((p) => p.rawNameTamil);
            const claimantNames = tx.claimants.map((p) => p.rawNameTamil);
            const allTamil = [...executantNames, ...claimantNames];
            const translated = await this.translation.translateMany(allTamil);
            let idx = 0;
            const executionDate = tx.executionDate ? new Date(tx.executionDate) : new Date();
            const registrationDate = tx.registrationDate ? new Date(tx.registrationDate) : executionDate;
            const [inserted] = await db_1.db
                .insert(schema_1.transactions)
                .values({
                documentNo: tx.documentNo,
                executionDate: executionDate.toISOString().slice(0, 10),
                registrationDate: registrationDate.toISOString().slice(0, 10),
                natureOfDeed: tx.natureOfDeed,
                marketValue: tx.marketValue ?? null,
                considerationValue: tx.considerationValue ?? null,
                pageNumber: tx.pageNumber ?? null,
            })
                .onConflictDoNothing({ target: [schema_1.transactions.documentNo] })
                .returning({ id: schema_1.transactions.id });
            if (!inserted)
                continue;
            const transactionId = inserted.id;
            for (const p of tx.executants) {
                const translatedName = translated[idx++] ?? null;
                await db_1.db.insert(schema_1.parties).values({
                    transactionId,
                    role: 'EXECUTANT',
                    rawNameTamil: p.rawNameTamil,
                    translatedNameEnglish: translatedName,
                });
            }
            for (const p of tx.claimants) {
                const translatedName = translated[idx++] ?? null;
                await db_1.db.insert(schema_1.parties).values({
                    transactionId,
                    role: 'CLAIMANT',
                    rawNameTamil: p.rawNameTamil,
                    translatedNameEnglish: translatedName,
                });
            }
            for (const prop of tx.properties) {
                await db_1.db.insert(schema_1.properties).values({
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
    async findMany(filters) {
        const { surveyNo, buyerName, sellerName, documentNo } = filters;
        const txList = await db_1.db.select().from(schema_1.transactions);
        const partyList = await db_1.db.select().from(schema_1.parties);
        const propList = await db_1.db.select().from(schema_1.properties);
        const txMap = new Map(txList.map((t) => [t.id, { ...t, parties: [], properties: [] }]));
        partyList.forEach((p) => {
            const t = txMap.get(p.transactionId);
            if (t)
                t.parties.push(p);
        });
        propList.forEach((p) => {
            const t = txMap.get(p.transactionId);
            if (t)
                t.properties.push(p);
        });
        let result = Array.from(txMap.values());
        if (documentNo) {
            result = result.filter((t) => t.documentNo.toLowerCase().includes(documentNo.toLowerCase()));
        }
        if (surveyNo) {
            result = result.filter((t) => t.properties.some((p) => p.surveyNo.replace(/\s/g, '').includes(surveyNo.replace(/\s/g, ''))));
        }
        if (buyerName) {
            const lower = buyerName.toLowerCase();
            result = result.filter((t) => t.parties.some((p) => p.role === 'CLAIMANT' && (p.translatedNameEnglish?.toLowerCase().includes(lower) || p.rawNameTamil.includes(buyerName))));
        }
        if (sellerName) {
            const lower = sellerName.toLowerCase();
            result = result.filter((t) => t.parties.some((p) => p.role === 'EXECUTANT' &&
                (p.translatedNameEnglish?.toLowerCase().includes(lower) || p.rawNameTamil.includes(sellerName))));
        }
        return result;
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [translation_service_1.TranslationService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map