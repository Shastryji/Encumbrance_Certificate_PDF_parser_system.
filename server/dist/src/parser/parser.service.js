"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParserService = void 0;
const common_1 = require("@nestjs/common");
const ec_parser_1 = require("./ec-parser");
const pdfParse = require('pdf-parse');
let ParserService = class ParserService {
    async extractTextFromPdf(buffer) {
        const data = await pdfParse(buffer);
        return { text: data.text, numPages: data.numpages };
    }
    async parseEcPdf(buffer) {
        const { text } = await this.extractTextFromPdf(buffer);
        return (0, ec_parser_1.parseEcPdfText)(text);
    }
};
exports.ParserService = ParserService;
exports.ParserService = ParserService = __decorate([
    (0, common_1.Injectable)()
], ParserService);
//# sourceMappingURL=parser.service.js.map