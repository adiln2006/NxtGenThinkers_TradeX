import { Injectable } from '@nestjs/common';

export interface TraderProfile {
  id: string;
  hiddenName: string; // e.g., "Trader_***"
  successRate: number; // 0-100
  profitProbability: number; // 0-100
  industry: string;
  rank: number;
}

@Injectable()
export class TradersService {
  private industries = ['Tech', 'Pharma', 'Finance', 'Energy', 'Consumer'];

  getTopTraders(): TraderProfile[] {
    // Simulate ranking fluctuation based on time (9:30 AM - 3:00 PM)
    // For simplicity, we'll just randomize slightly every call
    return Array.from({ length: 10 }, (_, i) => ({
      id: `trader_${i + 1}`,
      hiddenName: `Trader_${Math.random().toString(36).substring(7)}`,
      successRate: 70 + Math.random() * 25,
      profitProbability: 60 + Math.random() * 30,
      industry: this.industries[Math.floor(Math.random() * this.industries.length)],
      rank: i + 1,
    }));
  }
}
