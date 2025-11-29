import { Injectable } from '@nestjs/common';

@Injectable()
export class AgentsService {
  private readonly pythonServiceUrl = 'http://localhost:8000';

  async evaluateExpert(traderId: string) {
    try {
      const res = await fetch(`${this.pythonServiceUrl}/agents/evaluate-expert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trader_id: traderId,
          history: [] // Mock history
        })
      });
      if (!res.ok) throw new Error(`Python service error: ${res.statusText}`);
      return await res.json();
    } catch (error) {
      console.error('Expert Evaluation Failed:', error);
      // Return fallback/mock data if service is down
      return { score: 50, ranking: 'Unknown', risk_level: 'Unknown' };
    }
  }

  async getMarketStatus(symbol?: string) {
    try {
      const url = symbol 
        ? `${this.pythonServiceUrl}/agents/market-status?symbol=${symbol}`
        : `${this.pythonServiceUrl}/agents/market-status`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Python service error: ${res.statusText}`);
      return await res.json();
    } catch (error) {
      console.error('Market Status Check Failed:', error);
      return { symbol: symbol || 'GLOBAL', status: 'UNKNOWN', volatility_score: 0 };
    }
  }
}
