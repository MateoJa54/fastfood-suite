import { BadRequestException, Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { ValidateCouponDto } from './dto/validate_coupon.dto';
import { ValidateCouponResponse, DiscountType } from './dto/validate_coupon.response';

type CouponDoc = {
  code: string;
  type: DiscountType;
  value: number;
  minSubtotal?: number;
  maxDiscount?: number;
  isActive: boolean;
  startsAt?: any; // Firestore Timestamp | null
  endsAt?: any;
};

@Injectable()
export class CouponsService {
  constructor(private readonly firebase: FirebaseService) {}

  async validateCoupon(dto: ValidateCouponDto): Promise<ValidateCouponResponse> {
    const code = (dto.code || '').trim().toUpperCase();
    const subtotal = Number(dto.subtotal);

    if (!code) throw new BadRequestException('Coupon code is required');
    if (Number.isNaN(subtotal) || subtotal < 0) throw new BadRequestException('Invalid subtotal');

    const db = this.firebase.db;
    const snap = await db.collection('coupons').doc(code).get();

    if (!snap.exists) {
      return { valid: false, discount: 0, finalTotal: subtotal, reason: 'Cupón no existe' };
    }

    const c = snap.data() as CouponDoc;

    if (!c.isActive) {
      return { valid: false, discount: 0, finalTotal: subtotal, reason: 'Cupón inactivo' };
    }

    // Vigencia opcional
    const now = Date.now();
    const startsAt = c.startsAt?.toDate?.()?.getTime?.();
    const endsAt = c.endsAt?.toDate?.()?.getTime?.();

    if (startsAt && now < startsAt) {
      return { valid: false, discount: 0, finalTotal: subtotal, reason: 'Cupón aún no aplica' };
    }
    if (endsAt && now > endsAt) {
      return { valid: false, discount: 0, finalTotal: subtotal, reason: 'Cupón expirado' };
    }

    const minSubtotal = Number(c.minSubtotal ?? 0);
    if (subtotal < minSubtotal) {
      return {
        valid: false,
        discount: 0,
        finalTotal: subtotal,
        reason: `Mínimo requerido: $${minSubtotal.toFixed(2)}`,
      };
    }

    // Calcular descuento
    let discount = 0;
    if (c.type === 'PERCENT') {
      discount = subtotal * (Number(c.value) / 100);
    } else {
      discount = Number(c.value);
    }

    const maxDiscount = c.maxDiscount != null ? Number(c.maxDiscount) : null;
    if (maxDiscount != null && !Number.isNaN(maxDiscount)) {
      discount = Math.min(discount, maxDiscount);
    }

    discount = Math.max(0, Math.min(discount, subtotal)); // clamp
    const finalTotal = Math.max(0, subtotal - discount);

    return {
      valid: true,
      code: c.code ?? code,
      type: c.type,
      value: c.value,
      discount,
      finalTotal,
    };
  }
}
