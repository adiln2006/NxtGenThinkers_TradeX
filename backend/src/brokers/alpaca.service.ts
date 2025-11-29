import { Injectable, Logger } from '@nestjs/common';
import Alpaca from '@alpacahq/alpaca-trade-api';

@Injectable()
export class AlpacaService {
  private alpaca: any;
  private readonly logger = new Logger(AlpacaService.name);

  constructor() {
    this.alpaca = new Alpaca({
      keyId: 'PKYQP4H3NRFUCFLSMOKDW2OBSV',
      secretKey: '4UdPdswrm6Mov9ZQPmCK4EYL1Mxhds8J8wwr7aH1RJoo',
      paper: true,
    });
  }

  async getAccount() {
    try {
      return await this.alpaca.getAccount();
    } catch (error) {
      this.logger.error(`Failed to get account: ${error.message}`);
      throw error;
    }
  }

  async getBars(symbol: string, timeframe: string = '1Min', limit: number = 100) {
    try {
      const bars: any[] = [];
      const resp = this.alpaca.getBarsV2(symbol, {
        timeframe: timeframe,
        limit: limit,
      });
      
      for await (const bar of resp) {
        bars.push(bar);
      }
      return bars;
    } catch (error) {
      this.logger.error(`Failed to get bars for ${symbol}: ${error.message}`);
      throw error;
    }
  }

  async placeOrder(symbol: string, qty: number, side: 'buy' | 'sell', type: 'market' | 'limit' = 'market') {
    try {
      const order = await this.alpaca.createOrder({
        symbol,
        qty,
        side,
        type,
        time_in_force: 'day',
      });
      this.logger.log(`Order placed: ${order.id}`);
      return order;
    } catch (error) {
      this.logger.error(`Failed to place order: ${error.message}`);
      throw error;
    }
  }
}
