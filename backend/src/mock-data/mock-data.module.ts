import { Module } from '@nestjs/common';
import { MockDataController } from './mock-data.controller';
import { MarketService } from './market.service';
import { TradersService } from './traders.service';
import { AiService } from './ai.service';

@Module({
  controllers: [MockDataController],
  providers: [MarketService, TradersService, AiService],
})
export class MockDataModule {}
