import { Injectable } from '@nestjs/common';

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

@Injectable()
export class MarketService {
  private stocks = ['AAPL', 'GOOGL', 'TSLA', 'AMZN', 'MSFT'];

  getStocks() {
    return this.stocks;
  }

  generateCandles(symbol: string, count: number = 50): Candle[] {
    const candles: Candle[] = [];
    let currentPrice = 150 + Math.random() * 50;
    const now = new Date();

    for (let i = count; i > 0; i--) {
      const time = new Date(now.getTime() - i * 60000).toISOString(); // 1 min candles
      const open = currentPrice;
      const change = (Math.random() - 0.5) * 2;
      const close = open + change;
      const high = Math.max(open, close) + Math.random();
      const low = Math.min(open, close) - Math.random();

      candles.push({
        time,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
      });

      currentPrice = close;
    }
    return candles;
  }

  getCurrentPrice(symbol: string): number {
    return 150 + Math.random() * 50;
  }
}
