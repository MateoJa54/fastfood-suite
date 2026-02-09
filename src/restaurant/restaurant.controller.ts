import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { RestaurantService } from './restaurant.service';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { ConfirmCashDto } from './dto/confirm-cash.dto';

@UseGuards(FirebaseAuthGuard, AdminGuard)
@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurant: RestaurantService) {}

  @Get('orders')
  list(@Query('status') status?: string) {
    return this.restaurant.listOrders(status);
  }

  @Get('orders/:id')
  get(@Param('id') id: string) {
    return this.restaurant.getOrderById(id);
  }

  @Patch('orders/:id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.restaurant.updateStatus(id, dto.status, dto.message);
  }

  @Post('orders/:id/cash/confirm')
  confirmCash(@Param('id') id: string, @Body() dto: ConfirmCashDto) {
    return this.restaurant.confirmCash(id, dto.received);
  }
}
