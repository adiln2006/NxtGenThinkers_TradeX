import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MockBrokerService } from '../brokers/mock-broker.service';

@Injectable()
export class TradesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mockBroker: MockBrokerService,
  ) {}

  async getTradeHistory(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === 'PRO') {
      // Get signals created by this pro trader
      const signals = await this.prisma.signal.findMany({
        where: {
          strategy: {
            proUserId: userId
          }
        },
        include: {
          strategy: true,
          replicatedOrders: {
            select: {
              id: true,
              status: true,
              follower: { select: { email: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return {
        role: 'PRO',
        trades: signals.map(signal => ({
          id: signal.id,
          symbol: signal.symbol,
          side: signal.side,
          type: signal.type,
          quantity: signal.quantity.toString(),
          price: signal.price?.toString(),
          status: signal.status,
          createdAt: signal.createdAt,
          strategy: signal.strategy.name,
          replications: signal.replicatedOrders.length
        }))
      };
    } else {
      // Get replicated orders for this follower
      const replicatedOrders = await this.prisma.replicatedOrder.findMany({
        where: { followerId: userId },
        include: {
          signal: {
            include: {
              strategy: {
                include: {
                  proUser: { select: { email: true } }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return {
        role: 'FOLLOWER',
        trades: replicatedOrders.map(order => ({
          id: order.id,
          symbol: order.signal.symbol,
          side: order.signal.side,
          type: order.signal.type,
          quantity: order.signal.quantity.toString(),
          price: order.signal.price?.toString(),
          status: order.status,
          agentDecision: order.agentDecision,
          createdAt: order.createdAt,
          strategy: order.signal.strategy.name,
          proTrader: order.signal.strategy.proUser.email
        }))
      };
    }
  }

  async getPositions(accountId: string) {
    return this.mockBroker.getPositions(accountId);
  }
}
