import { Controller, Get, Param, Post, Req, UseGuards, Body } from '@nestjs/common';
import { Request } from 'express';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create_order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post()
  async create(@Body() dto: CreateOrderDto, @Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.ordersService.createOrder(uid, dto);
  }

  // ✅ HISTORIAL (poner ANTES de :id)
  @UseGuards(FirebaseAuthGuard)
  @Get('me')
  async me(@Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.ordersService.getMyOrders(uid);
  }

  @UseGuards(FirebaseAuthGuard)
  @Get(':id')
  async getById(@Param('id') id: string, @Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.ordersService.getOrderByIdForUser(uid, id);
  }

  @UseGuards(FirebaseAuthGuard)
  @Get(':id/tracking')
  async getTracking(@Param('id') id: string, @Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.ordersService.getTrackingForUser(uid, id);
  }
}
