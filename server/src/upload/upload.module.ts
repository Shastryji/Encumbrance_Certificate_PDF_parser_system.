import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { ParserService } from '../parser/parser.service';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  imports: [TransactionsModule],
  controllers: [UploadController],
  providers: [ParserService],
})
export class UploadModule {}
