import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class StoresService {
  constructor(private readonly firebase: FirebaseService) {}

  async listActive() {
    const snap = await this.firebase.db
      .collection('stores')
      .where('isActive', '==', true)
      .get();

    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
}
