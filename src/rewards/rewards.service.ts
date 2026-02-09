import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class RewardsService {
  constructor(private readonly firebase: FirebaseService) {}

  // GET /rewards/me
  async getForUser(userId: string) {
    if (!userId) throw new BadRequestException('No autenticado');

    const db = this.firebase.db;
    const uRef = db.collection('users').doc(userId);
    const uSnap = await uRef.get();

    const points = uSnap.exists ? Number(uSnap.data()?.points ?? 0) : 0;
    const level = this.levelFromPoints(points);

    return { points, level };
  }

  levelFromPoints(points: number) {
    if (points >= 300) return 'GOLD';
    if (points >= 120) return 'SILVER';
    return 'BRONZE';
  }

  // Se llama cuando una orden pasa a PAID, para sumar puntos solo 1 vez
  async applyForOrderPaid(userId: string, orderId: string) {
    if (!userId) throw new BadRequestException('No autenticado');
    if (!orderId) throw new BadRequestException('orderId requerido');

    const db = this.firebase.db;
    const oRef = db.collection('orders').doc(orderId);
    const oSnap = await oRef.get();
    if (!oSnap.exists) throw new NotFoundException('Orden no existe');

    const o = oSnap.data() as any;

    // status debe ser PAID
    const status = String(o.status ?? '');
    if (status !== 'PAID') return { ok: true, skipped: 'status_not_paid' };

    // evitar doble conteo
    if (o.rewardsApplied === true) return { ok: true, skipped: 'already_applied' };

    const total = Number(o.pricing?.total ?? 0);
    const addPoints = Math.max(0, Math.floor(total));

    const uRef = db.collection('users').doc(userId);

    await db.runTransaction(async (tx) => {
      const freshOrder = await tx.get(oRef);
      if (!freshOrder.exists) throw new NotFoundException('Orden no existe');
      const fo = freshOrder.data() as any;

      if (fo.rewardsApplied === true) return;

      const uSnap = await tx.get(uRef);
      const current = uSnap.exists ? Number(uSnap.data()?.points ?? 0) : 0;

      tx.set(
        uRef,
        { points: current + addPoints, updatedAt: new Date() },
        { merge: true },
      );

      tx.set(oRef, { rewardsApplied: true, updatedAt: new Date() }, { merge: true });
    });

    return { ok: true, added: addPoints };
  }
}
