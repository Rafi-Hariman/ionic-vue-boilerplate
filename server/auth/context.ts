import type { DecodedIdToken } from 'firebase-admin/auth';

import { adminServices } from '../firebase.js';
import { HttpError } from '../http/errors.js';

export interface AuthContext {
  token: DecodedIdToken;
  admin: boolean;
}
export async function authenticate(request: Request): Promise<AuthContext> {
  if (process.env.TAMARA_BACKEND_ENABLED !== 'true') throw new HttpError(503, 'Backend TAMARA belum diaktifkan.');
  const origin = request.headers.get('origin');
  const expectedOrigin = process.env.TAMARA_APP_ORIGIN;
  const deploymentOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
  if (!expectedOrigin || (origin && origin !== expectedOrigin && origin !== deploymentOrigin))
    throw new HttpError(403, 'Asal permintaan tidak diizinkan.');
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ') || authorization.length > 8192)
    throw new HttpError(401, 'Silakan login kembali.');
  const { auth, db } = adminServices();
  let token: DecodedIdToken;
  try {
    token = await auth.verifyIdToken(authorization.slice(7), true);
  } catch {
    throw new HttpError(401, 'Sesi berakhir. Silakan login kembali.');
  }
  if (token.firebase.sign_in_provider !== 'google.com' || token.email_verified !== true)
    throw new HttpError(403, 'Gunakan akun Google dengan email terverifikasi.');
  const admin = (await db.collection('admins').doc(token.uid).get()).get('active') === true;
  return { token, admin };
}
export function requireAdmin(context: AuthContext): void {
  if (!context.admin) throw new HttpError(403, 'Akses hanya untuk admin.');
}
export function requireRespondent(context: AuthContext): void {
  if (context.admin) throw new HttpError(403, 'Gunakan akun responden untuk aktivitas pembelajaran.');
}
