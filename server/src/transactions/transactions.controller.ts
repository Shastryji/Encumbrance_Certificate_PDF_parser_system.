import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TransactionsService, TransactionFilters } from './transactions.service';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async list(
    @Query('surveyNo') surveyNo?: string,
    @Query('buyerName') buyerName?: string,
    @Query('sellerName') sellerName?: string,
    @Query('documentNo') documentNo?: string,
    @Query('houseNo') houseNo?: string,
  ) {
    const filters: TransactionFilters = {
      surveyNo,
      buyerName,
      sellerName,
      documentNo,
      houseNo,
    };
    return this.transactions.findMany(filters);
  }
}
