import { Timestamp, type DocumentReference } from 'firebase-admin/firestore';
import { createHash, randomUUID } from 'node:crypto';

import { allMediaDone, simulationScenarios, type LearningState } from '../../shared/learning.js';
import { adminServices } from '../firebase.js';
import {
  aiConfigured,
  containsPrivateOrRealCaseDetails,
  outOfScopeReply,
  privacyReply,
  simulationReply,
} from '../gemini.js';
import { HttpError } from '../http/errors.js';
import { text } from '../http/validation.js';
import { millis, readParticipant, simulationRef, progressRef } from '../repositories/participants.js';

export async function sendTurn(ref: DocumentReference, body: Record<string, unknown>): Promise<LearningState> {
  if (!aiConfigured())
    throw new HttpError(503, 'Simulasi Gemini belum diaktifkan. Hubungi pengelola atau pilih lewati simulasi.');
  const message = text(body.message, 500);
  if (containsPrivateOrRealCaseDetails(message)) throw new HttpError(422, privacyReply);
  const id = text(body.requestId, 80);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(id)) throw new HttpError(400, 'Identitas permintaan tidak valid.');
  const scenario = body.scenario;
  if (typeof scenario !== 'number' || !Number.isInteger(scenario) || !simulationScenarios[scenario])
    throw new HttpError(400, 'Skenario tidak valid.');
  if (!Number.isInteger(body.turn) || Number(body.turn) < 0 || Number(body.turn) > 2)
    throw new HttpError(400, 'Giliran tidak valid.');
  const hash = createHash('sha256')
    .update(JSON.stringify([scenario, body.turn, message]))
    .digest('hex');
  const { db } = adminServices();
  const uid = ref.id;
  const practiceId = body.practiceId === undefined ? undefined : text(body.practiceId, 80);
  if (practiceId && !/^[a-zA-Z0-9-]{16,80}$/.test(practiceId))
    throw new HttpError(400, 'Identitas latihan tidak valid.');
  const session = practiceId ? { practiceId } : undefined;
  const expectedDecision = practiceId ? 'completed' : 'pending';
  const simRef = simulationRef(uid, practiceId);
  const reservation = await db.runTransaction(async (tx) => {
    const doc = await readParticipant(uid, tx, session);
    if (practiceId && doc.learning.chat.length && doc.progress.ionicPracticeId !== practiceId)
      throw new HttpError(409, 'Sesi latihan sudah berubah. Muat ulang simulasi.');
    if (doc.turnReceipts?.[id]) {
      if (doc.turnReceipts[id] !== hash) throw new HttpError(409, 'Permintaan yang sama memiliki isi berbeda.');
      return { duplicate: true, state: doc.learning };
    }
    const now = Date.now();
    if (!allMediaDone(doc.learning) || doc.learning.ai !== expectedDecision)
      throw new HttpError(409, 'Tahap simulasi belum tersedia atau sudah ditutup.');
    if (
      doc.learning.chat.filter((m) => m.role === 'user').length !== body.turn ||
      doc.learning.chat.filter((m) => m.role === 'user').length >= 3
    )
      throw new HttpError(409, 'Giliran berubah. Muat ulang percakapan.');
    if (doc.learning.chat.length && doc.learning.scenario !== null && doc.learning.scenario !== scenario)
      throw new HttpError(409, 'Skenario tidak dapat diubah setelah percakapan dimulai.');
    if (doc.pendingTurn && doc.pendingTurn.until > now)
      throw new HttpError(409, 'Balasan sedang diproses. Tunggu lalu muat ulang percakapan.');
    if (doc.aiAttempts >= 8)
      throw new HttpError(
        429,
        practiceId
          ? 'Silakan mulai sesi latihan baru.'
          : 'Batas percobaan simulasi tercapai. Hubungi pengelola atau pilih lewati simulasi.',
      );
    const lastAttempt = practiceId ? (millis(doc.progress.ionicPracticeLastAttemptAt) ?? 0) : doc.aiLastAttempt;
    if (now - lastAttempt < 5000) throw new HttpError(429, 'Tunggu beberapa detik sebelum mencoba kembali.');
    if (practiceId)
      tx.set(progressRef(uid), { ionicPracticeLastAttemptAt: Timestamp.fromMillis(now) }, { merge: true });
    tx.set(
      simRef,
      {
        ionicPendingTurn: { id, hash },
        lockId: id,
        busyUntil: Timestamp.fromMillis(now + 90000),
        requestCount: doc.aiAttempts + 1,
        ionicLastAttemptAt: Timestamp.fromMillis(now),
        createdAt: doc.simulation?.createdAt ?? Timestamp.now(),
      },
      { merge: true },
    );
    return { duplicate: false, state: doc.learning, previousPracticeId: doc.progress.ionicPracticeId };
  });
  if (reservation.duplicate) return reservation.state;
  try {
    const result = await simulationReply(reservation.state, scenario, message);
    if (result.disposition === 'redirect') throw new HttpError(422, outOfScopeReply);
    if (result.disposition === 'privacy_concern') throw new HttpError(422, privacyReply);
    const expected = body.turn === 2 ? 'reflect' : 'continue';
    if (result.disposition !== expected) throw new Error('Respons simulasi tidak sesuai giliran. Silakan coba lagi.');
    const reply = result.text;
    return await db.runTransaction(async (tx) => {
      const doc = await readParticipant(uid, tx, session);
      if (
        doc.pendingTurn?.id !== id ||
        doc.pendingTurn.hash !== hash ||
        doc.learning.ai !== expectedDecision ||
        (practiceId && doc.progress.ionicPracticeId !== reservation.previousPracticeId)
      )
        throw new HttpError(409, 'Konteks percakapan berubah. Muat ulang status.');
      const learning = {
        ...doc.learning,
        scenario,
        lastTurnId: id,
        chat: [
          ...doc.learning.chat,
          { role: 'user' as const, text: message },
          { role: 'assistant' as const, text: reply },
        ],
      };
      const feedback = learning.chat.length >= 6 ? { summary: reply, strengths: [], improvements: [] } : null;
      // Older reservations may contain only the opening of a previously selected scenario.
      const history =
        doc.learning.chat.length && Array.isArray(doc.simulation?.messages)
          ? doc.simulation.messages
          : [{ role: 'model', text: simulationScenarios[scenario]!.opening }];
      tx.set(
        simRef,
        {
          scenarioId: scenario === 0 ? 'sinta' : 'dimas',
          messages: [...history, { role: 'user', text: message }, { role: 'model', text: reply }],
          ionicLastTurnId: id,
          ionicPendingTurn: null,
          lockId: null,
          busyUntil: null,
          ionicTurnReceipts: { ...doc.turnReceipts, [id]: hash },
          ...(feedback ? { feedback } : {}),
          ...(practiceId && feedback ? { completedAt: Timestamp.now() } : {}),
          updatedAt: Timestamp.now(),
        },
        { merge: true },
      );
      if (body.turn === 0 && practiceId) tx.set(progressRef(uid), { ionicPracticeId: practiceId }, { merge: true });
      else if (body.turn === 0)
        tx.set(progressRef(uid), { simulationDecision: 'participating', updatedAt: Timestamp.now() }, { merge: true });
      learning.simulationFeedback = feedback;
      return learning;
    });
  } catch (cause) {
    // Release only our lease. No transcripts are appended when the provider failed.
    await db
      .runTransaction(async (tx) => {
        const doc = await readParticipant(uid, tx, session);
        if (doc.pendingTurn?.id === id) tx.update(simRef, { ionicPendingTurn: null, lockId: null, busyUntil: null });
      })
      .catch(() => undefined);
    if (cause instanceof HttpError) throw cause;
    throw new HttpError(503, cause instanceof Error ? cause.message : 'Simulasi gagal. Coba lagi.');
  }
}

/** Existing React sessions may have 3–5 replies without their final feedback yet. */
export async function ensureSimulationFeedback(uid: string): Promise<void> {
  const { db } = adminServices();
  const ref = simulationRef(uid);
  const lockId = randomUUID();
  const state = await db.runTransaction(async (tx) => {
    const doc = await readParticipant(uid, tx);
    if (doc.simulation?.feedback || doc.learning.ai === 'completed') return null;
    if (
      !allMediaDone(doc.learning) ||
      doc.learning.ai !== 'pending' ||
      doc.learning.chat.filter((m) => m.role === 'user').length < 3
    )
      throw new HttpError(409, 'Selesaikan tiga giliran percakapan terlebih dahulu.');
    if (doc.pendingTurn) throw new HttpError(409, 'Tunggu balasan selesai.');
    if (!aiConfigured()) throw new HttpError(503, 'Simulasi belum tersedia. Coba lagi nanti.');
    if (doc.aiAttempts >= 12) throw new HttpError(429, 'Batas percobaan simulasi tercapai.');
    tx.update(ref, { lockId, busyUntil: Timestamp.fromMillis(Date.now() + 90000), requestCount: doc.aiAttempts + 1 });
    return doc.learning;
  });
  if (!state) return;
  try {
    const result = await simulationReply(state, state.scenario ?? 0, 'Berikan refleksi latihan sesuai rubrik.', true);
    if (result.disposition !== 'reflect') throw new Error('Refleksi simulasi tidak sesuai format latihan.');
    await db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      if (doc.get('lockId') !== lockId) throw new HttpError(409, 'Percakapan berubah. Muat ulang halaman.');
      tx.update(ref, {
        feedback: { summary: result.text, strengths: [], improvements: [] },
        lockId: null,
        busyUntil: null,
      });
    });
  } catch (cause) {
    await db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      if (doc.get('lockId') === lockId) tx.update(ref, { lockId: null, busyUntil: null });
    });
    if (cause instanceof HttpError) throw cause;
    throw new HttpError(503, 'Umpan balik belum tersedia. Coba lagi.');
  }
}
