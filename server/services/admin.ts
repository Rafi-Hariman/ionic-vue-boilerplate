import { Timestamp } from 'firebase-admin/firestore';

import type { ParticipantPage } from '../../shared/contracts/api.js';
import { readyForSchedule, type Participant } from '../../shared/learning.js';
import { requireAdmin, type AuthContext } from '../auth/context.js';
import { adminServices } from '../firebase.js';
import { HttpError } from '../http/errors.js';
import { text, documentId } from '../http/validation.js';
import {
  millis,
  publicParticipant,
  listParticipants,
  readParticipant,
  progressRef,
} from '../repositories/participants.js';

export async function getParticipants(context: AuthContext, cursor: unknown): Promise<ParticipantPage> {
  requireAdmin(context);
  return {
    ...(await listParticipants(cursor)),
    serverNow: new Date().toISOString(),
    scheduleEditsAllowed: true,
  };
}
export async function setSchedule(context: AuthContext, body: Record<string, unknown>): Promise<Participant> {
  requireAdmin(context);
  const token = context.token;
  const { db } = adminServices();
  const uid = text(body.uid, 128);
  documentId(uid);
  const value = text(body.value, 40);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+07:00$/.test(value) || !Number.isFinite(Date.parse(value)))
    throw new HttpError(400, 'Jadwal harus tanggal dan waktu WIB yang valid.');
  const normalized = new Date(Date.parse(value) + 7 * 3600000).toISOString().slice(0, 19) + '+07:00';
  if (normalized !== value) throw new HttpError(400, 'Tanggal tidak valid.');
  return db.runTransaction(async (tx) => {
    const target = progressRef(uid);
    const [role, doc] = await Promise.all([tx.get(db.collection('admins').doc(token.uid)), readParticipant(uid, tx)]);
    if (role.get('active') !== true) throw new HttpError(403, 'Hak admin telah berubah.');
    if (!readyForSchedule(doc.learning) || doc.learning.post !== null)
      throw new HttpError(409, 'Peserta belum siap atau posttest sudah selesai.');
    if (millis(doc.attempts.posttest?.startedAt) !== null)
      throw new HttpError(409, 'Post-test sudah dimulai. Jadwal tidak dapat diubah.');
    if (doc.learning.schedule === value) return publicParticipant(doc);
    if (Date.parse(value) <= Date.now())
      throw new HttpError(400, 'Jadwal harus berupa tanggal dan waktu mendatang dalam WIB.');
    if (body.expectedSchedule !== doc.learning.schedule)
      throw new HttpError(409, 'Jadwal berubah. Muat ulang data sebelum menyimpan.');
    const learning = { ...doc.learning, schedule: value };
    tx.set(
      target,
      {
        posttestAvailableAt: Timestamp.fromDate(new Date(value)),
        posttestScheduleUpdatedAt: Timestamp.now(),
        posttestScheduleUpdatedBy: token.uid,
        ionicScheduleAudit: [
          ...(doc.scheduleAudit ?? []),
          { at: new Date().toISOString(), by: token.uid, previous: doc.learning.schedule, value },
        ],
        updatedAt: Timestamp.now(),
      },
      { merge: true },
    );
    return { ...publicParticipant(doc), learning };
  });
}
