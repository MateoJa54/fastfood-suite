export type DiscountType = 'PERCENT' | 'AMOUNT';

export class ValidateCouponResponse {
  valid: boolean;
  code?: string;
  type?: DiscountType;
  value?: number;

  discount: number;    // monto
  finalTotal: number;  // subtotal - discount

  reason?: string;     // para mostrar error en UI (mínimo, expirado, etc.)
}
