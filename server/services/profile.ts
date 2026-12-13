import type { Profile } from '../../shared/contracts/api.js';
import type { AuthContext } from '../auth/context.js';
import { ensureParticipant, participantRef } from '../repositories/participants.js';

export async function syncProfile({ token, admin }: AuthContext): Promise<Profile> {
  if (!admin) await ensureParticipant(token, participantRef(token.uid));
  return {
    id: token.uid,
    name: typeof token.name === 'string' ? token.name.slice(0, 200) : 'Peserta',
    email: token.email ?? '',
    role: admin ? 'admin' : 'respondent',
    consentAt: null,
  };
}
