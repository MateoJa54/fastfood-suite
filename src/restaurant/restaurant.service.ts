import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { NotificationsService } from '../notifications/notifications.service';
import { nanoid } from 'nanoid';

function toIso(value: any): string | null {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return null;
}

@Injectable()
export class RestaurantService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly notifications: NotificationsService,
  ) {}

  async listOrders(status?: string) {
    let q = this.firebase.db.collection('orders') as FirebaseFirestore.Query;

    if (status && status.trim().length > 0) {
      q = q.where('status', '==', status.trim());
    }

    // Ordenadas por createdAt desc (Firestore puede requerir índice si usas where+orderBy)
    const snap = await q.orderBy('createdAt', 'desc').limit(50).get();

    return snap.docs.map((d) => {
      const o = d.data() as any;
      return {
        id: d.id,
        status: o.status ?? 'CREATED',
        deliveryType: o.deliveryType,
        total: Number(o.pricing?.total ?? 0),
        userId: o.userId,
        createdAt: toIso(o.createdAt),
      };
    });
  }

  async getOrderById(orderId: string) {
    const ref = this.firebase.db.collection('orders').doc(orderId);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException('Orden no existe');

    const o = snap.data() as any;
    return {
      id: snap.id,
      userId: o.userId,
      status: o.status ?? 'CREATED',
      deliveryType: o.deliveryType,
      storeId: o.storeId ?? null,
      deliveryAddress: o.deliveryAddress ?? null,
      items: Array.isArray(o.items) ? o.items : [],
      pricing: {
        subtotal: Number(o.pricing?.subtotal ?? 0),
        discount: Number(o.pricing?.discount ?? 0),
        total: Number(o.pricing?.total ?? 0),
        couponCode: o.pricing?.couponCode ?? null,
      },
      createdAt: toIso(o.createdAt),
      updatedAt: toIso(o.updatedAt),
    };
  }

  async updateStatus(orderId: string, status: string, message?: string) {
    const ref = this.firebase.db.collection('orders').doc(orderId);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException('Orden no existe');

    const o = snap.data() as any;
    const userId = o.userId as string;
    if (!userId) throw new BadRequestException('Orden sin userId');

    const now = new Date();

    const batch = this.firebase.db.batch();

    batch.update(ref, { status, updatedAt: now });

    batch.set(ref.collection('tracking').doc(), {
      type: status,
      title: this.titleForStatus(status),
      message: message ?? null,
      createdAt: now,
    });

    await batch.commit();

    await this.notifications.sendOrderUpdateToUser(userId, {
      title: 'Actualización de tu pedido',
      body: message ?? this.titleForStatus(status),
      orderId,
      type: 'ORDER_STATUS',
    });

    return { ok: true, status };
  }

  async confirmCash(orderId: string, received: boolean) {
    if (!received) return { ok: true, received: false };

    const ref = this.firebase.db.collection('orders').doc(orderId);
    const snap = await ref.get();
    if (!snap.exists) throw new NotFoundException('Orden no existe');

    const o = snap.data() as any;
    const userId = o.userId as string;
    const total = Number(o.pricing?.total ?? 0);

    const now = new Date();
    const paymentId = nanoid(10);

    const batch = this.firebase.db.batch();

    // crea pago confirmado (no borra el pending; queda auditoría)
    batch.set(ref.collection('payments').doc(paymentId), {
      method: 'CASH',
      status: 'PAID',
      amount: total,
      cash: { received: true },
      createdAt: now,
    });

    batch.update(ref, { status: 'PAID', updatedAt: now });

    batch.set(ref.collection('tracking').doc(), {
      type: 'CASH_CONFIRMED',
      title: 'Efectivo confirmado',
      message: 'El restaurante confirmó tu pago en efectivo',
      createdAt: now,
    });

    await batch.commit();

    await this.notifications.sendOrderUpdateToUser(userId, {
      title: 'Pago confirmado',
      body: 'El restaurante confirmó tu pago en efectivo',
      orderId,
      type: 'ORDER_STATUS',
    });

    return { ok: true, status: 'PAID' };
  }

  private titleForStatus(status: string) {
    switch (status) {
      case 'PREPARING': return 'Preparando tu pedido';
      case 'READY': return 'Tu pedido está listo';
      case 'ON_THE_WAY': return 'Tu pedido va en camino';
      case 'DELIVERED': return 'Pedido entregado';
      case 'CANCELLED': return 'Pedido cancelado';
      case 'PAID': return 'Pago registrado';
      default: return status;
    }
  }
}
