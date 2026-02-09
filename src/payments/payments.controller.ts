import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard'; // ajusta ruta
import { PaymentsService } from './payments.service';
import { PayCardSimulateDto } from './dto/pay_card_simulate.dto';
import { PayCashSimulateDto } from './dto/pay_cash_simulate.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post('card/simulate')
  async payCard(@Body() dto: PayCardSimulateDto, @Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.paymentsService.simulateCard(uid, dto);
  }

  @UseGuards(FirebaseAuthGuard)
  @Post('cash/simulate')
  async payCash(@Body() dto: PayCashSimulateDto, @Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.paymentsService.simulateCash(uid, dto);
  }
}
