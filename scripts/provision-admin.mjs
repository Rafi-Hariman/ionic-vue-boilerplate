/** Trusted operator only. Run after the intended Google account has signed in. */
import { adminServices } from '../server/firebase.ts';
import { deleteApp, getApps } from 'firebase-admin/app';
import { Timestamp } from 'firebase-admin/firestore';
const [uid, confirmation] = process.argv.slice(2);
if (!uid || confirmation !== '--confirm') throw new Error('Gunakan: node --env-file=.env.local scripts/provision-admin.mjs FIREBASE_UID --confirm');
const {auth, db} = adminServices();
const user = await auth.getUser(uid);
if (
  user.disabled ||
  !user.emailVerified ||
  user.email?.toLowerCase() !== 'worldofplate@gmail.com' ||
  !user.providerData.some((provider) => provider.providerId === 'google.com')
)
  throw new Error('UID bukan akun Google admin awal yang terverifikasi. Tidak ada perubahan.');
await db
  .collection('admins')
  .doc(uid)
  .set({ active: true, provisionedAt: Timestamp.now(), provisionedBy: 'trusted-operator' }, { merge: true });
console.log('Hak admin awal TAMARA disimpan. Keluar dan login kembali untuk memperbarui tampilan.');

await Promise.all(getApps().map(deleteApp));
