import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { MarketService } from './market.service';
import { TradersService } from './traders.service';
import { AiService } from './ai.service';

@Controller('mock-data')
export class MockDataController {
  constructor(
    private readonly marketService: MarketService,
    private readonly tradersService: TradersService,
    private readonly aiService: AiService,
  ) {}

  @Get('market/candles')
  getCandles(@Query('symbol') symbol: string) {
    return this.marketService.generateCandles(symbol || 'AAPL');
  }

  @Get('traders/top')
  getTopTraders() {
    return this.tradersService.getTopTraders();
  }

  @Post('ai/analyze')
  analyzeTraders(@Body() body: { traders: any[] }) {
    return this.aiService.analyzeTraders(body.traders);
  }
}
