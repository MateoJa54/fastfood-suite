import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { CouponsService } from './coupons.service';
import { ValidateCouponDto } from './dto/validate_coupon.dto';

@Controller('coupons')
export class CouponsController {
  constructor(private readonly coupons: CouponsService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post('validate')
  validate(@Body() dto: ValidateCouponDto) {
    return this.coupons.validateCoupon(dto);
  }
}
