import { BadRequestException, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CreateOrderDto } from './dto/create_order.dto';
import { nanoid } from 'nanoid';

type SizeOpt = { id: string; name: string; priceDelta: number };
type AddonOpt = { id: string; name: string; price: number };

type ProductDoc = {
  name: string;
  description?: string;
  categoryId?: string;
  basePrice: number;
  imageUrl?: string | null;
  isActive: boolean;
  customization?: {
    sizes?: SizeOpt[];
    addons?: AddonOpt[];
    removables?: { id: string; name: string }[];
  };
};

type CouponDoc = {
  code: string;
  type: 'PERCENT' | 'AMOUNT';
  value: number;
  minSubtotal?: number;
  maxDiscount?: number;
  isActive: boolean;
  startsAt?: any; // Firestore Timestamp | null
  endsAt?: any;
};
type OrderDetailDto = {
  id: string;
  userId: string;
  status: string;
  deliveryType: 'PICKUP' | 'DELIVERY';

  storeId: string | null;
  deliveryAddress: { line1: string; reference?: string | null; city: string } | null;

  items?: any[]; // si quieres devolver items también
  pricing: { subtotal: number; discount: number; total: number; couponCode?: string | null };

  createdAt: string | null; // ISO
  updatedAt: string | null; // ISO
};
type TrackingEventDto = {
  id: string;
  type: string;
  title: string;
  message?: string | null;
  createdAt: string | null; // ISO
};


@Injectable()
export class OrdersService {
  constructor(private readonly firebase: FirebaseService) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    if (!userId) throw new BadRequestException('No autenticado');
    if (!dto.items || dto.items.length === 0) throw new BadRequestException('Carrito vacío');

    // Validar entrega
    if (dto.deliveryType === 'PICKUP') {
      if (!dto.storeId) throw new BadRequestException('storeId requerido para PICKUP');
    } else if (dto.deliveryType === 'DELIVERY') {
      const a = dto.deliveryAddress;
      if (!a?.line1 || !a?.city) throw new BadRequestException('deliveryAddress incompleta');
    } else {
      throw new BadRequestException('deliveryType inválido');
    }

    const db = this.firebase.db;

    // 1) Validar items contra products y recalcular subtotal
    const itemSnapshots: any[] = [];
    let subtotal = 0;

    for (const it of dto.items) {
      if (!it.productId) throw new BadRequestException('productId requerido');
      if (!it.qty || it.qty < 1) throw new BadRequestException('qty inválido');

      const pSnap = await db.collection('products').doc(it.productId).get();
      if (!pSnap.exists) throw new BadRequestException(`Producto no existe: ${it.productId}`);

      const p = pSnap.data() as ProductDoc;
      if (!p.isActive) throw new BadRequestException(`Producto inactivo: ${it.productId}`);

      const cust = (p.customization ?? {}) as {
        sizes?: SizeOpt[];
        addons?: AddonOpt[];
        removables?: { id: string; name: string }[];
      };

      const sizes: SizeOpt[] = Array.isArray(cust.sizes) ? cust.sizes : [];
      const addons: AddonOpt[] = Array.isArray(cust.addons) ? cust.addons : [];

      // Size seleccionado
      let sizeObj: SizeOpt | null = null;
      if (it.selectedSizeId) {
        sizeObj = sizes.find((s) => s.id === it.selectedSizeId) ?? null;
        if (!sizeObj) throw new BadRequestException(`Tamaño inválido: ${it.selectedSizeId}`);
      }

      // Addons seleccionados
      const selectedAddonIds: string[] = Array.isArray(it.selectedAddonIds) ? it.selectedAddonIds : [];
      const selectedAddons: AddonOpt[] = selectedAddonIds.map((id) => {
        const a = addons.find((x) => x.id === id);
        if (!a) throw new BadRequestException(`Addon inválido: ${id}`);
        return a;
      });

      // Pricing igual que Flutter:
      // unit = basePrice + sizeDelta + sum(addons)
      const sizeDelta = sizeObj?.priceDelta ?? 0;
      const addonsSum = selectedAddons.reduce((sum, a) => sum + Number(a.price ?? 0), 0);
      const unitTotal = Number(p.basePrice) + Number(sizeDelta) + Number(addonsSum);
      const lineTotal = unitTotal * Number(it.qty);

      subtotal += lineTotal;

      

      // Snapshot (para que el pedido no cambie si cambia el catálogo)
      itemSnapshots.push({
        productId: it.productId,
        nameSnapshot: p.name,
        imageUrlSnapshot: p.imageUrl ?? null,
        basePriceSnapshot: Number(p.basePrice),

        selectedSize: sizeObj
          ? { id: sizeObj.id, name: sizeObj.name, priceDelta: Number(sizeObj.priceDelta) }
          : null,

        selectedAddons: selectedAddons.map((a) => ({
          id: a.id,
          name: a.name,
          price: Number(a.price),
        })),

        removedIds: Array.isArray(it.removedIds) ? it.removedIds : [],

        qty: Number(it.qty),
        unitTotal,
        lineTotal,
      });
    }

    // 2) Validar cupón (opcional) y calcular discount
 // 2) Validar cupón (opcional) y calcular discount
let discount = 0;
let couponCode: string | null = null;

if (dto.couponCode && dto.couponCode.trim().length > 0) {
  const code = dto.couponCode.trim().toUpperCase();
  const cSnap = await db.collection('coupons').doc(code).get();

  if (!cSnap.exists) throw new BadRequestException('Cupón no existe');

  const c = cSnap.data() as CouponDoc;

  if (!c.isActive) throw new BadRequestException('Cupón inactivo');

  // Vigencia opcional
  const now = Date.now();
  const startsAt = c.startsAt?.toDate?.()?.getTime?.();
  const endsAt = c.endsAt?.toDate?.()?.getTime?.();

  if (startsAt && now < startsAt) throw new BadRequestException('Cupón aún no aplica');
  if (endsAt && now > endsAt) throw new BadRequestException('Cupón expirado');

  const minSubtotal = Number(c.minSubtotal ?? 0);
  if (subtotal < minSubtotal) {
    throw new BadRequestException(`Mínimo requerido: ${minSubtotal.toFixed(2)}`);
  }

  if (c.type === 'PERCENT') discount = subtotal * (Number(c.value) / 100);
  else discount = Number(c.value);

  if (c.maxDiscount != null) discount = Math.min(discount, Number(c.maxDiscount));

  // clamp
  discount = Math.max(0, Math.min(discount, subtotal));
  couponCode = code;
}

const total = Math.max(0, subtotal - discount);


    // 3) Crear order
    const orderId = nanoid(12);
    const now = new Date();

    const orderDoc = {
      userId,
      status: 'CREATED',

      deliveryType: dto.deliveryType,
      storeId: dto.deliveryType === 'PICKUP' ? dto.storeId : null,
      deliveryAddress: dto.deliveryType === 'DELIVERY' ? dto.deliveryAddress : null,

      items: itemSnapshots,

      pricing: {
        subtotal,
        discount,
        total,
        couponCode,
      },

      createdAt: now,
      updatedAt: now,
    };

    await db.collection('orders').doc(orderId).set(orderDoc);

    // ✅ Tracking inicial
    await db
      .collection('orders')
      .doc(orderId)
      .collection('tracking')
      .add({
        type: 'CREATED',
        title: 'Orden creada',
        message: 'Tu pedido fue recibido',
        createdAt: now,
      });

    return { orderId, status: 'CREATED', total };
  }
    async getOrderByIdForUser(userId: string, orderId: string): Promise<OrderDetailDto> {
    if (!userId) throw new BadRequestException('No autenticado');
    if (!orderId || orderId.trim().length === 0) throw new BadRequestException('orderId requerido');

    const db = this.firebase.db;

    const ref = db.collection('orders').doc(orderId);
    const snap = await ref.get();

    if (!snap.exists) throw new NotFoundException('Orden no existe');

    const o = snap.data() as any;

    // ✅ Ownership
    if (o.userId !== userId) throw new ForbiddenException('No autorizado');

    return this.mapOrderDetail(snap.id, o);
  }

  private mapOrderDetail(id: string, o: any): OrderDetailDto {
    return {
      id,
      userId: o.userId,
      status: o.status ?? 'CREATED',
      deliveryType: o.deliveryType,

      storeId: o.storeId ?? null,
      deliveryAddress: o.deliveryAddress ?? null,

      // Si NO quieres items, borra esta línea:
      items: Array.isArray(o.items) ? o.items : [],

      pricing: {
        subtotal: Number(o.pricing?.subtotal ?? 0),
        discount: Number(o.pricing?.discount ?? 0),
        total: Number(o.pricing?.total ?? 0),
        couponCode: o.pricing?.couponCode ?? null,
      },

      createdAt: this.toIso(o.createdAt),
      updatedAt: this.toIso(o.updatedAt),
    };
  }

  private toIso(value: any): string | null {
    if (!value) return null;

    // Firestore Timestamp
    if (typeof value.toDate === 'function') return value.toDate().toISOString();

    // JS Date (tu createOrder usa new Date())
    if (value instanceof Date) return value.toISOString();

    // ya viene string
    if (typeof value === 'string') return value;

    return null;
  }
  async getTrackingForUser(userId: string, orderId: string): Promise<TrackingEventDto[]> {
    if (!userId) throw new BadRequestException('No autenticado');
    if (!orderId || orderId.trim().length === 0) throw new BadRequestException('orderId requerido');

    const db = this.firebase.db;

    // 1) Verificar que la orden existe y pertenece al usuario
    const orderRef = db.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) throw new NotFoundException('Orden no existe');

    const order = orderSnap.data() as any;
    if (order.userId !== userId) throw new ForbiddenException('No autorizado');

    // 2) Leer subcolección tracking ordenada por fecha
    const qSnap = await orderRef
      .collection('tracking')
      .orderBy('createdAt', 'asc')
      .get();

    // 3) Mapear a DTO
    return qSnap.docs.map((d) => {
      const e = d.data() as any;
      return {
        id: d.id,
        type: String(e.type ?? ''),
        title: String(e.title ?? ''),
        message: e.message ?? null,
        createdAt: this.toIso(e.createdAt),
      } as TrackingEventDto;
    });
  }
 async getMyOrders(userId: string) {
  if (!userId) throw new BadRequestException('No autenticado');

  const snap = await this.firebase.db
    .collection('orders')
    .where('userId', '==', userId)
    .limit(50)
    .get();

  const rows = snap.docs.map((d) => {
    const o = d.data() as any;
    const createdAtIso = this.toIso(o.createdAt);
    return {
      id: d.id,
      status: o.status ?? 'CREATED',
      deliveryType: o.deliveryType,
      total: Number(o.pricing?.total ?? 0),
      createdAt: createdAtIso,
      _createdAtMs: createdAtIso ? new Date(createdAtIso).getTime() : 0,
    };
  });

  // Ordenar desc en memoria
  rows.sort((a, b) => b._createdAtMs - a._createdAtMs);

  // quitar campo interno
  return rows.map(({ _createdAtMs, ...rest }) => rest);
}

}
