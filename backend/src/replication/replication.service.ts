import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BrokersService } from '../brokers/brokers.service';
import { OrderParams } from '../brokers/interfaces/broker.interface';
import { TradeSide, TradeType, SignalStatus, ReplicationStatus } from '@prisma/client';

@Injectable()
export class ReplicationService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => BrokersService))
    private readonly brokersService: BrokersService,
  ) {}

  async replicateOrder(proUserId: string, order: OrderParams) {
    console.log(`Replicating order for Pro User ${proUserId}:`, order);

    // 1. Find or Create Strategy for Pro User
    let strategy = await this.prisma.strategy.findFirst({
      where: { proUserId },
    });

    if (!strategy) {
      strategy = await this.prisma.strategy.create({
        data: {
          proUserId,
          name: 'Default Strategy',
          description: 'Auto-generated strategy',
        },
      });
    }

    // 2. Create Signal
    const signal = await this.prisma.signal.create({
      data: {
        strategyId: strategy.id,
        symbol: order.symbol,
        side: order.side as TradeSide,
        type: order.type as TradeType,
        quantity: order.quantity,
        price: order.price,
        status: SignalStatus.FILLED, // Assuming Pro order is filled
      },
    });

    // 3. Find Followers
    const followers = await this.prisma.follow.findMany({
      where: {
        strategyId: strategy.id,
        status: 'ACTIVE',
      },
      include: {
        follower: true,
      },
    });

    console.log(`Found ${followers.length} followers for strategy ${strategy.id}`);

    // 4. Replicate for each follower
    for (const follow of followers) {
      try {
        // --- Compliance Agent Check ---
        console.log(`Running Compliance Check for ${order.symbol}...`);
        let complianceDecision = 'APPROVED';
        let complianceReason = 'Auto-approved (Agent unavailable)';

        try {
          const agentRes = await fetch('http://localhost:8000/agents/compliance-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              symbol: order.symbol,
              side: order.side,
              quantity: order.quantity,
              price: order.price
            })
          });
          
          if (agentRes.ok) {
            const agentData = await agentRes.json();
            complianceDecision = agentData.decision;
            complianceReason = agentData.reason;
            console.log(`Compliance Agent Decision: ${complianceDecision} (${complianceReason})`);
          } else {
            console.warn('Compliance Agent returned error:', agentRes.status);
          }
        } catch (agentError) {
          console.warn('Failed to contact Compliance Agent:', agentError.message);
        }

        if (complianceDecision === 'BLOCKED') {
          console.warn(`Replication BLOCKED for ${follow.followerId}: ${complianceReason}`);
          // Log the blocked attempt
          await this.prisma.replicatedOrder.create({
            data: {
              signalId: signal.id,
              followerId: follow.followerId,
              status: ReplicationStatus.FAILED,
              agentDecision: 'BLOCKED',
              agentReason: complianceReason
            },
          });
          continue; // Skip this follower
        }
        // -----------------------------

        // Create ReplicatedOrder record
        const replicatedOrder = await this.prisma.replicatedOrder.create({
          data: {
            signalId: signal.id,
            followerId: follow.followerId,
            status: ReplicationStatus.PENDING,
            agentDecision: 'APPROVED',
            agentReason: complianceReason
          },
        });

        // Get Follower's Broker Account (simplified: get first account)
        const accounts = await this.brokersService.getAccounts(follow.followerId);
        if (accounts.length === 0) {
          console.warn(`Follower ${follow.followerId} has no broker account. Skipping.`);
          await this.prisma.replicatedOrder.update({
            where: { id: replicatedOrder.id },
            data: { status: ReplicationStatus.FAILED, agentReason: 'No broker account' },
          });
          continue;
        }

        const accountId = accounts[0].id;

        // Place Order for Follower
        // Simplified logic: 1:1 quantity replication for MVP
        // In real app, we'd scale based on allocationAmount
        const result = await this.brokersService.placeOrder(accountId, {
          symbol: order.symbol,
          side: order.side,
          type: order.type,
          quantity: order.quantity, // TODO: Scale this
          price: order.price,
        });

        // Update ReplicatedOrder status
        await this.prisma.replicatedOrder.update({
          where: { id: replicatedOrder.id },
          data: {
            status: ReplicationStatus.FILLED,
            brokerOrderId: result.id,
          },
        });

        console.log(`Replicated order for follower ${follow.followerId}: ${result.id}`);

      } catch (error) {
        console.error(`Failed to replicate for follower ${follow.followerId}:`, error);
        // Log failure in DB (if we had the ID, but we might fail before creating it)
      }
    }
  }
}
