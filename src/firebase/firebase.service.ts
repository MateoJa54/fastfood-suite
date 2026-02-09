import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { messaging } from 'firebase-admin';
import { readFileSync } from 'fs';

@Injectable()
export class FirebaseService {
  private app: admin.app.App;
  public db: admin.firestore.Firestore;

  constructor() {
  console.log('ENV GOOGLE_APPLICATION_CREDENTIALS =', process.env.GOOGLE_APPLICATION_CREDENTIALS);


    if (!admin.apps.length) {
      const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      if (!credPath) throw new Error('Missing GOOGLE_APPLICATION_CREDENTIALS');

      const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));

      this.app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
    } else {
      this.app = admin.app();
    }

    this.db = admin.firestore();
  }

  auth() {
    return admin.auth();
  }
    messaging() {
    return admin.messaging();
  }
}


