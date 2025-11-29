import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BrokersModule } from './brokers/brokers.module';
import { ReplicationModule } from './replication/replication.module';
import { AgentsModule } from './agents/agents.module';
import { TradesModule } from './trades/trades.module';

import { MockDataModule } from './mock-data/mock-data.module';

@Module({
  imports: [UsersModule, PrismaModule, AuthModule, BrokersModule, ReplicationModule, AgentsModule, TradesModule, MockDataModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
