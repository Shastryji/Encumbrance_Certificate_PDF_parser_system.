import { Injectable } from '@nestjs/common';
import translate from 'google-translate-api-x';

/**
 * Translates Tamil text to English. On timeout/failure, returns null so caller
 * can store raw_name_tamil and avoid data loss.
 */
@Injectable()
export class TranslationService {
  async translateTamilToEnglish(tamilText: string): Promise<string | null> {
    if (!tamilText?.trim()) return null;
    try {
      const result = await translate(tamilText, {
        from: 'ta',
        to: 'en',
        requestOptions: { timeout: 10000 },
      });
      return typeof result?.text === 'string' ? result.text.trim() : null;
    } catch {
      return null;
    }
  }

  async translateMany(tamilTexts: string[]): Promise<(string | null)[]> {
    const out: (string | null)[] = [];
    for (const text of tamilTexts) {
      out.push(await this.translateTamilToEnglish(text));
    }
    return out;
  }
}
