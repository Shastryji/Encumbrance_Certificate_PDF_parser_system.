"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TranslationService = void 0;
const common_1 = require("@nestjs/common");
const google_translate_api_x_1 = __importDefault(require("google-translate-api-x"));
let TranslationService = class TranslationService {
    async translateTamilToEnglish(tamilText) {
        if (!tamilText?.trim())
            return null;
        try {
            const result = await (0, google_translate_api_x_1.default)(tamilText, {
                from: 'ta',
                to: 'en',
                requestOptions: { timeout: 10000 },
            });
            return typeof result?.text === 'string' ? result.text.trim() : null;
        }
        catch {
            return null;
        }
    }
    async translateMany(tamilTexts) {
        const out = [];
        for (const text of tamilTexts) {
            out.push(await this.translateTamilToEnglish(text));
        }
        return out;
    }
};
exports.TranslationService = TranslationService;
exports.TranslationService = TranslationService = __decorate([
    (0, common_1.Injectable)()
], TranslationService);
//# sourceMappingURL=translation.service.js.map