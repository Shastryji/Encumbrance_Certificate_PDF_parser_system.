import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { ParserService } from '../parser/parser.service';
import { TransactionsService } from '../transactions/transactions.service';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly parser: ParserService,
    private readonly transactions: TransactionsService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 50 * 1024 * 1024 } }))
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file?.buffer) throw new BadRequestException('No file uploaded');
    const parsed = await this.parser.parseEcPdf(file.buffer);
    const { count } = await this.transactions.saveParsedTransactions(parsed);
    return { success: true, count, totalParsed: parsed.length };
  }
}
