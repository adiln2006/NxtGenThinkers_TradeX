import { Injectable } from '@nestjs/common';
import { TraderProfile } from './traders.service';

export interface TradeSuggestion {
  symbol: string;
  action: 'BUY' | 'SELL';
  confidence: number;
  reasoning: string;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
}

@Injectable()
export class AiService {
  analyzeTraders(selectedTraders: TraderProfile[]): TradeSuggestion {
    const symbols = ['AAPL', 'TSLA', 'NVDA', 'AMD'];
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const action = Math.random() > 0.5 ? 'BUY' : 'SELL';
    const confidence = 75 + Math.random() * 20;
    
    // Simple logic: more selected traders = higher confidence (simulated)
    const boost = selectedTraders.length * 2; 

    return {
      symbol,
      action,
      confidence: Math.min(99, confidence + boost),
      reasoning: `Based on the analysis of ${selectedTraders.length} top traders, there is a strong signal to ${action} ${symbol}. The consensus indicates positive momentum in the ${selectedTraders[0]?.industry || 'Tech'} sector.`,
      entryPrice: 150 + Math.random() * 10,
      targetPrice: 170 + Math.random() * 10,
      stopLoss: 140 + Math.random() * 10,
    };
  }
}
