export interface OrderParams {
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT';
  quantity: number;
  price?: number;
}

export interface OrderResult {
  id: string;
  status: 'FILLED' | 'PENDING' | 'REJECTED';
  filledPrice?: number;
  filledQuantity?: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  unrealizedPnL: number;
}

export interface IBroker {
  getPositions(accountId: string): Promise<Position[]>;
  placeOrder(accountId: string, order: OrderParams): Promise<OrderResult>;
}
