import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { BrokersService } from './brokers.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ConnectBrokerDto } from './dto/connect-broker.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('brokers')
@UseGuards(JwtAuthGuard)
export class BrokersController {
  constructor(private readonly brokersService: BrokersService) {}

  @Post('connect')
  async connectBroker(@Request() req, @Body() body: ConnectBrokerDto) {
    return this.brokersService.connectBroker(req.user.userId, body.brokerName, body.apiKey);
  }

  @Get('accounts')
  async getAccounts(@Request() req) {
    return this.brokersService.getAccounts(req.user.userId);
  }

  @Get('positions/:accountId')
  async getPositions(@Param('accountId') accountId: string) {
    return this.brokersService.getPositions(accountId);
  }

  @Post('order/:accountId')
  async placeOrder(
    @Param('accountId') accountId: string,
    @Body() order: CreateOrderDto,
  ) {
    return this.brokersService.placeOrder(accountId, order);
  }
}
