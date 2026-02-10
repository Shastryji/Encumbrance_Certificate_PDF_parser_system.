import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UploadModule } from './upload/upload.module';
import { TransactionsModule } from './transactions/transactions.module';
import { TranslationModule } from './translation/translation.module';

@Module({
  imports: [TranslationModule, AuthModule, UploadModule, TransactionsModule],
})
export class AppModule {}
