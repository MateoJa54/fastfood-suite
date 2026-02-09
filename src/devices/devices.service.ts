import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class DevicesService {
  constructor(private readonly firebase: FirebaseService) {}

  async registerToken(userId: string, fcmToken: string, platform: string) {
    try {
      const ref = this.firebase.db
        .collection('users')
        .doc(userId)
        .collection('devices')
        .doc(fcmToken);

      await ref.set(
        { fcmToken, platform, updatedAt: new Date().toISOString() },
        { merge: true },
      );

      return { ok: true };
    } catch (e: any) {
      console.error('Firestore write error:', e?.message || e);
      throw e; // temporal para ver el stack en consola
    }
  }
}

