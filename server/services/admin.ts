import { Timestamp } from 'firebase-admin/firestore';

import type { ParticipantPage } from '../../shared/contracts/api.js';
import { type PosttestSettings, readyForSchedule, type Participant } from '../../shared/learning.js';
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
  posttestSettingsRef,
  readPosttestSettings,
} from '../repositories/participants.js';

export async function getParticipants(context: AuthContext, cursor: unknown): Promise<ParticipantPage> {
  requireAdmin(context);
  const posttestSettings = await readPosttestSettings();
  return {
    posttestSettings,
    ...(await listParticipants(cursor, posttestSettings)),
    serverNow: new Date().toISOString(),
    scheduleEditsAllowed: !posttestSettings.immediate,
  };
}
export async function setPosttestMode(context: AuthContext, body: Record<string, unknown>): Promise<PosttestSettings> {
  requireAdmin(context);
  const { immediate, revision } = body;
  if (typeof immediate !== 'boolean' || typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0)
    throw new HttpError(400, 'Pengaturan posttest tidak valid.');
  const { db } = adminServices();
  return db.runTransaction(async (tx) => {
    const role = await tx.get(db.collection('admins').doc(context.token.uid));
    if (role.get('active') !== true) throw new HttpError(403, 'Hak admin telah berubah.');
    const current = await readPosttestSettings(tx);
    if (revision !== current.revision)
      throw new HttpError(409, 'Mode telah diubah admin lain. Perbarui data sebelum mencoba lagi.');
    if (current.immediate === immediate) return current;
    const next = { immediate, revision: revision + 1 };
    tx.set(posttestSettingsRef(), { ...next, updatedAt: Timestamp.now(), updatedBy: context.token.uid }, { merge: true });
    return next;
  });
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
    if (doc.learning.immediatePosttest || doc.learning.aiDecidedAt)
      throw new HttpError(409, 'Akses posttest sudah diatur otomatis.');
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
