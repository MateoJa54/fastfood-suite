import 'dotenv/config';
import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';

async function main() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) throw new Error('Missing GOOGLE_APPLICATION_CREDENTIALS');
  const projectId = process.env.FIREBASE_PROJECT_ID;

  const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId,
    });
  }

  const db = admin.firestore();

  const coupons = [
    {
      id: 'PROMO10',
      data: {
        code: 'PROMO10',
        type: 'PERCENT',
        value: 10,
        minSubtotal: 20,
        maxDiscount: 8,
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
    {
      id: 'AMOUNT5',
      data: {
        code: 'AMOUNT5',
        type: 'AMOUNT',
        value: 5,
        minSubtotal: 15,
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
    {
      id: 'EXPIRED20',
      data: {
        code: 'EXPIRED20',
        type: 'PERCENT',
        value: 20,
        minSubtotal: 10,
        isActive: true,
        // endsAt en pasado (expirado)
        endsAt: admin.firestore.Timestamp.fromDate(new Date('2020-01-01T00:00:00Z')),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
    {
      id: 'INACTIVE10',
      data: {
        code: 'INACTIVE10',
        type: 'PERCENT',
        value: 10,
        minSubtotal: 10,
        isActive: false,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
  ];

  for (const c of coupons) {
    await db.collection('coupons').doc(c.id).set(c.data, { merge: true });
  }

  console.log('✅ Seed coupons completed!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
