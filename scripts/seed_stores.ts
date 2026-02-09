import 'dotenv/config';
import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';

async function main() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) throw new Error('Missing GOOGLE_APPLICATION_CREDENTIALS');

  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error('Missing FIREBASE_PROJECT_ID');

  const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId,
    });
  }

  const db = admin.firestore();

  const stores = [
    {
      id: 'kfc_recreo',
      data: {
        name: 'KFC El Recreo',
        address: 'Centro Comercial El Recreo',
        lat: -0.2482,
        lng: -78.5206,
        phone: '0999999999',
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
    {
      id: 'kfc_quicentro',
      data: {
        name: 'KFC Quicentro',
        address: 'Av. Naciones Unidas y Shyris',
        lat: -0.1767,
        lng: -78.4791,
        phone: '0988888888',
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
    {
      id: 'kfc_cumbaya',
      data: {
        name: 'KFC Cumbayá',
        address: 'Plaza Cumbayá',
        lat: -0.2057,
        lng: -78.4311,
        phone: '0977777777',
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    },
  ];

  for (const s of stores) {
    await db.collection('stores').doc(s.id).set(s.data, { merge: true });
  }

  console.log('✅ Seed stores completed!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
