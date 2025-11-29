import { Module, forwardRef } from '@nestjs/common';
import { MockBrokerService } from './mock-broker.service';
import { BrokersService } from './brokers.service';
import { BrokersController } from './brokers.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ReplicationModule } from '../replication/replication.module';
import { AlpacaService } from './alpaca.service';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => ReplicationModule),
  ],
  controllers: [BrokersController],
  providers: [BrokersService, MockBrokerService, AlpacaService],
  exports: [MockBrokerService, BrokersService, AlpacaService],
})
export class BrokersModule {}
