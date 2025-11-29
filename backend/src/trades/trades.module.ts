import { Module } from '@nestjs/common';
import { TradesService } from './trades.service';
import { TradesController } from './trades.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { BrokersModule } from '../brokers/brokers.module';
import { ReplicationModule } from '../replication/replication.module';

@Module({
  imports: [PrismaModule, BrokersModule, ReplicationModule],
  controllers: [TradesController],
  providers: [TradesService],
})
export class TradesModule {}
