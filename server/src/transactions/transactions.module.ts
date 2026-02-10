import { Module } from '@nestjs/common';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TranslationService } from '../translation/translation.service';

@Module({
  controllers: [TransactionsController],
  providers: [TransactionsService, TranslationService],
  exports: [TransactionsService],
})
export class TransactionsModule {}
