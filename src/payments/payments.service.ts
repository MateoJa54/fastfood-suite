import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { PayCardSimulateDto } from './dto/pay_card_simulate.dto';
import { PayCashSimulateDto } from './dto/pay_cash_simulate.dto';
import { nanoid } from 'nanoid';
import { RewardsService } from 'src/rewards/rewards.service';

@Injectable()
export class PaymentsService {
  constructor(private readonly firebase: FirebaseService, private readonly rewards: RewardsService,) {
    
  }

  async simulateCard(userId: string, dto: PayCardSimulateDto) {
    if (!userId) throw new BadRequestException('No autenticado');

    const orderId = dto.orderId?.trim();
    if (!orderId) throw new BadRequestException('orderId requerido');

    const holderName = dto.holderName?.trim();
    if (!holderName || holderName.length < 3) throw new BadRequestException('holderName inválido');

    const cardNumber = this.onlyDigits(dto.cardNumber);
    if (cardNumber.length < 12 || cardNumber.length > 19) throw new BadRequestException('cardNumber inválido');
    if (!this.luhn(cardNumber)) throw new BadRequestException('Tarjeta inválida');

    const mm = this.onlyDigits(dto.expiryMM);
    const yy = this.onlyDigits(dto.expiryYY);
    if (!this.isValidExpiry(mm, yy)) throw new BadRequestException('Expiración inválida');

    const cvv = this.onlyDigits(dto.cvv);
    if (!(cvv.length === 3 || cvv.length === 4)) throw new BadRequestException('CVV inválido');

    const db = this.firebase.db;

    // 1) cargar order y validar ownership
    const orderRef = db.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) throw new NotFoundException('Orden no existe');

    const order = orderSnap.data() as any;
    if (order.userId !== userId) throw new ForbiddenException('No autorizado');

    const total = Number(order.pricing?.total ?? 0);
    if (!(total > 0)) throw new BadRequestException('Total inválido');

    const status = String(order.status ?? 'CREATED');
    if (status === 'PAID') throw new BadRequestException('La orden ya está pagada');

    // 2) crear payment + update order + tracking (batch)
    const now = new Date();
    const paymentId = nanoid(12);
    const brand = this.cardBrand(cardNumber);
    const last4 = cardNumber.slice(-4);

    const batch = db.batch();

    batch.set(orderRef.collection('payments').doc(paymentId), {
      method: 'CARD',
      status: 'PAID',
      amount: this.round2(total),
      currency: 'USD',
      card: { brand, last4, holderName },
      createdAt: now,
    });

    batch.update(orderRef, {
      status: 'PAID',
      updatedAt: now,
    });

    batch.set(orderRef.collection('tracking').doc(nanoid(12)), {
      type: 'PAID',
      title: 'Pago aprobado',
      message: 'Tu pago con tarjeta fue aprobado',
      createdAt: now,
    });

    await batch.commit();

  await this.rewards.applyForOrderPaid(userId, orderId);


    return {
      ok: true,
      orderId,
      orderStatus: 'PAID',
      paymentStatus: 'PAID',
      method: 'CARD',
      amount: this.round2(total),
      card: { brand, last4 },
    };
  }

  async simulateCash(userId: string, dto: PayCashSimulateDto) {
    if (!userId) throw new BadRequestException('No autenticado');

    const orderId = dto.orderId?.trim();
    if (!orderId) throw new BadRequestException('orderId requerido');

    const paidWith = Number(dto.paidWith);
    if (!Number.isFinite(paidWith) || paidWith <= 0) throw new BadRequestException('paidWith inválido');

    const db = this.firebase.db;

    // 1) cargar order y validar ownership
    const orderRef = db.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) throw new NotFoundException('Orden no existe');

    const order = orderSnap.data() as any;
    if (order.userId !== userId) throw new ForbiddenException('No autorizado');

    const total = Number(order.pricing?.total ?? 0);
    if (!(total > 0)) throw new BadRequestException('Total inválido');

    const status = String(order.status ?? 'CREATED');
    if (status === 'PAID') throw new BadRequestException('La orden ya está pagada');

    if (paidWith + 1e-9 < total) throw new BadRequestException('Monto insuficiente');

    const change = this.round2(paidWith - total);

    // 2) payment + order status + tracking
    const now = new Date();
    const paymentId = nanoid(12);

    const batch = db.batch();

    batch.set(orderRef.collection('payments').doc(paymentId), {
      method: 'CASH',
      status: 'PENDING',
      amount: this.round2(total),
      currency: 'USD',
      cash: { paidWith: this.round2(paidWith), change },
      createdAt: now,
    });

    batch.update(orderRef, {
      status: 'AWAITING_CASH',
      updatedAt: now,
    });

    batch.set(orderRef.collection('tracking').doc(nanoid(12)), {
      type: 'AWAITING_CASH',
      title: 'Pago en efectivo',
      message: `Pago en efectivo registrado. Cambio: $${change.toFixed(2)}`,
      createdAt: now,
    });

    await batch.commit();

    return {
      ok: true,
      orderId,
      orderStatus: 'AWAITING_CASH',
      paymentStatus: 'PENDING',
      method: 'CASH',
      amount: this.round2(total),
      cash: { paidWith: this.round2(paidWith), change },
    };
  }

  // ---------- helpers ----------
  private onlyDigits(s: string): string {
    return String(s ?? '').replace(/\D/g, '');
  }

  private round2(n: number): number {
    return Math.round(n * 100) / 100;
  }

  private luhn(num: string): boolean {
    let sum = 0;
    let alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      const d = num.charCodeAt(i) - 48;
      if (d < 0 || d > 9) return false;
      let x = d;
      if (alt) {
        x *= 2;
        if (x > 9) x -= 9;
      }
      sum += x;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  private isValidExpiry(mm: string, yy: string): boolean {
    const m = Number(mm);
    const y = Number(yy);
    if (!Number.isInteger(m) || m < 1 || m > 12) return false;
    if (!Number.isInteger(y) || y < 0 || y > 99) return false;

    // Interpretar YY como 20YY (válido para el horizonte del proyecto)
    const fullYear = 2000 + y;

    const now = new Date();
    // Expira al final del mes
    const exp = new Date(fullYear, m, 0, 23, 59, 59, 999);
    return exp.getTime() > now.getTime();
  }

  private cardBrand(cardNumber: string): string {
    // Simple y presentable para expo
    if (cardNumber.startsWith('4')) return 'VISA';
    if (cardNumber.startsWith('5')) return 'MASTERCARD';
    if (cardNumber.startsWith('34') || cardNumber.startsWith('37')) return 'AMEX';
    if (cardNumber.startsWith('6')) return 'DISCOVER';
    return 'CARD';
  }
}
