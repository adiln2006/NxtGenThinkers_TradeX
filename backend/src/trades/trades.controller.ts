import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { TradesService } from './trades.service';
import { AlpacaService } from '../brokers/alpaca.service';
import { ReplicationGateway } from '../replication/replication.gateway';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('trades')
@UseGuards(JwtAuthGuard)
export class TradesController {
  constructor(
    private readonly tradesService: TradesService,
    private readonly alpacaService: AlpacaService,
    private readonly replicationGateway: ReplicationGateway,
  ) {}

  @Get('history')
  async getHistory(@Request() req) {
    return this.tradesService.getTradeHistory(req.user.userId);
  }

  @Get('positions/:accountId')
  async getPositions(@Param('accountId') accountId: string) {
    return this.tradesService.getPositions(accountId);
  }

  @Post('place')
  async placeTrade(@Request() req, @Body() tradeDto: { symbol: string; qty: number; side: 'buy' | 'sell' }) {
    // 1. Place order on Alpaca
    const order = await this.alpacaService.placeOrder(tradeDto.symbol, tradeDto.qty, tradeDto.side);

    // 2. Save to DB (Skipping detailed DB save for MVP speed, just logging)
    console.log('Trade placed:', order);

    // 3. Notify Followers
    this.replicationGateway.notifyNewTrade({
      symbol: tradeDto.symbol,
      side: tradeDto.side,
      qty: tradeDto.qty,
      price: order.filled_avg_price || order.limit_price || 150.00, // Mock price if not filled yet
      timestamp: new Date(),
      traderId: req.user.userId,
    });

    return order;
  }
}
