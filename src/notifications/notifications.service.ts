import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly firebase: FirebaseService) {}

  async sendOrderUpdateToUser(userId: string, payload: {
    title: string;
    body: string;
    orderId: string;
    type?: string; // e.g. ORDER_STATUS
  }) {
    const devicesSnap = await this.firebase.db
      .collection('users')
      .doc(userId)
      .collection('devices')
      .get();

    const tokens = devicesSnap.docs
      .map((d) => (d.data() as any)?.fcmToken)
      .filter((t) => typeof t === 'string' && t.length > 10);

    if (tokens.length === 0) return { ok: true, sent: 0 };

    // multicast
    const res = await this.firebase.messaging().sendEachForMulticast({
      tokens,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        orderId: payload.orderId,
        type: payload.type ?? 'ORDER_STATUS',
      },
      android: { priority: 'high' },
    });

    return { ok: true, sent: res.successCount, failed: res.failureCount };
  }
}
