import 'dotenv/config';
import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';

function parseAdminsFromEnv(value?: string): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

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

  // ✅ Opción A: admins desde .env (recomendado)
  // ADMIN_UIDS="uid1,uid2,uid3"
  const adminUids = parseAdminsFromEnv(process.env.ADMIN_UIDS);

  // ✅ Opción B: hardcode (si prefieres)
  // const adminUids = ['TU_UID_AQUI'];

  if (adminUids.length === 0) {
    throw new Error(
      'No admin UIDs provided. Set ADMIN_UIDS in .env (comma-separated).',
    );
  }

  for (const uid of adminUids) {
    await db
      .collection('admins')
      .doc(uid)
      .set(
        {
          active: true,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
  }

  console.log(`✅ Seed admins completed! (${adminUids.length} admins)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
