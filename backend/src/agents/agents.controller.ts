import { Controller, Get, Param, Query } from '@nestjs/common';
import { AgentsService } from './agents.service';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get('expert/:traderId')
  async evaluateExpert(@Param('traderId') traderId: string) {
    return this.agentsService.evaluateExpert(traderId);
  }

  @Get('market-status')
  async getMarketStatus(@Query('symbol') symbol?: string) {
    return this.agentsService.getMarketStatus(symbol);
  }
}
