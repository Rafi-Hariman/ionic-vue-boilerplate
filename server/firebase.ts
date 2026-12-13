import { cert, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';

export function adminServices(): { auth: Auth; db: Firestore } {
  let app = getApps().find((entry) => entry.name === 'tamara-server');
  if (!app) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const file = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (!projectId || !!clientEmail !== !!privateKey) throw new Error('Konfigurasi server belum lengkap.');
    let account: ServiceAccount;
    if (clientEmail && privateKey) account = { projectId, clientEmail, privateKey };
    else if (file && !process.env.VERCEL && !process.env.VERCEL_ENV && process.env.NODE_ENV !== 'production') {
      const value = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
      if (
        value.project_id !== projectId ||
        typeof value.client_email !== 'string' ||
        typeof value.private_key !== 'string'
      )
        throw new Error('Kredensial Firebase tidak cocok dengan project.');
      account = { projectId, clientEmail: value.client_email, privateKey: value.private_key };
    } else throw new Error('Konfigurasi server belum lengkap.');
    if (process.env.VITE_FIREBASE_PROJECT_ID && process.env.VITE_FIREBASE_PROJECT_ID !== projectId)
      throw new Error('Project Firebase klien dan server berbeda.');
    app = initializeApp({ credential: cert(account), projectId }, 'tamara-server');
  }
  return { auth: getAuth(app), db: getFirestore(app) };
}
