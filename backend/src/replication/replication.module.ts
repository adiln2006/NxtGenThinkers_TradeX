import { Module, forwardRef } from '@nestjs/common';
import { ReplicationService } from './replication.service';
import { ReplicationGateway } from './replication.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { BrokersModule } from '../brokers/brokers.module';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => BrokersModule),
  ],
  providers: [ReplicationService, ReplicationGateway],
  exports: [ReplicationService, ReplicationGateway],
})
export class ReplicationModule {}
