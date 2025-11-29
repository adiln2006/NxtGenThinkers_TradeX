import { Injectable } from '@nestjs/common';
import { IBroker, OrderParams, OrderResult, Position } from './interfaces/broker.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MockBrokerService implements IBroker {
  private positions: Map<string, Position[]> = new Map();

  async getPositions(accountId: string): Promise<Position[]> {
    return this.positions.get(accountId) || [];
  }

  async placeOrder(accountId: string, order: OrderParams): Promise<OrderResult> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const filledPrice = order.price || (order.symbol === 'AAPL' ? 150 : 30000); // Mock prices
    
    // Update local mock positions
    const currentPositions = this.positions.get(accountId) || [];
    const existingPosIndex = currentPositions.findIndex(p => p.symbol === order.symbol);

    if (existingPosIndex > -1) {
      const pos = currentPositions[existingPosIndex];
      if (order.side === 'BUY') {
        const totalCost = (pos.quantity * pos.averagePrice) + (order.quantity * filledPrice);
        pos.quantity += order.quantity;
        pos.averagePrice = totalCost / pos.quantity;
      } else {
        pos.quantity -= order.quantity;
      }
      // Remove if closed
      if (pos.quantity <= 0) {
        currentPositions.splice(existingPosIndex, 1);
      }
    } else if (order.side === 'BUY') {
      currentPositions.push({
        symbol: order.symbol,
        quantity: order.quantity,
        averagePrice: filledPrice,
        currentPrice: filledPrice,
        unrealizedPnL: 0
      });
    }

    this.positions.set(accountId, currentPositions);

    return {
      id: uuidv4(),
      status: 'FILLED',
      filledPrice,
      filledQuantity: order.quantity,
    };
  }
}
