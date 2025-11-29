import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { MockBrokerService } from './mock-broker.service';
import { OrderParams } from './interfaces/broker.interface';
import { PrismaService } from '../prisma/prisma.service';
import { ReplicationService } from '../replication/replication.service';

@Injectable()
export class BrokersService {
  constructor(
    private readonly mockBroker: MockBrokerService,
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => ReplicationService))
    private readonly replicationService: ReplicationService,
  ) {}

  async connectBroker(userId: string, brokerName: string, apiKey: string) {
    return this.prisma.brokerAccount.create({
      data: {
        userId,
        brokerName,
        credentialsEncrypted: apiKey, // In real app, encrypt this!
        isPaperTrading: true,
      },
    });
  }

  async getAccounts(userId: string) {
    return this.prisma.brokerAccount.findMany({
      where: { userId },
    });
  }

  async getPositions(accountId: string) {
    // In real app, we'd look up which broker this account uses
    return this.mockBroker.getPositions(accountId);
  }

  async placeOrder(accountId: string, order: OrderParams) {
    const result = await this.mockBroker.placeOrder(accountId, order);

    // Check if this is a Pro User and trigger replication
    const account = await this.prisma.brokerAccount.findUnique({
      where: { id: accountId },
      include: { user: true },
    });

    if (account && account.user.role === 'PRO') {
      // Async replication (fire and forget for now, or await if critical)
      this.replicationService.replicateOrder(account.userId, order).catch(err => {
        console.error('Replication trigger failed:', err);
      });
    }

    return result;
  }
}
