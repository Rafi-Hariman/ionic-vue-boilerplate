import type { DecodedIdToken } from 'firebase-admin/auth';
import { Timestamp, FieldPath, type DocumentReference, type Transaction } from 'firebase-admin/firestore';

import {
  assessmentInstrument,
  knowledgeOnlyVersion,
  previousInstrumentVersion,
  type AssessmentType,
} from '../../shared/assessments.js';
import { applyPosttestSettings, defaultPosttestSettings, type PosttestSettings, freshLearning, type Participant, type LearningState, type LearningAction } from '../../shared/learning.js';
import { adminServices } from '../firebase.js';
import { HttpError } from '../http/errors.js';
import { documentId } from '../http/validation.js';

type Data = Record<string, unknown>;
export interface ParticipantDocument extends Participant {
  progress: Data;
  attempts: Record<AssessmentType, Data | undefined>;
  simulation: Data | undefined;
  pendingTurn?: { id: string; hash: string; until: number } | null;
  turnReceipts: Record<string, string>;
  aiAttempts: number;
  aiLastAttempt: number;
  scheduleAudit: { at: string; by: string; previous: string; value: string }[];
}
export function millis(value: unknown): number | null {
  return value instanceof Timestamp ? value.toMillis() : null;
}
function iso(value: unknown): string | null {
  const time = millis(value);
  return time === null ? null : new Date(time).toISOString();
}
function record(value: unknown): Data {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Data) : {};
}
export function canonicalParticipant(
  uid: string,
  user: Data,
  progress: Data,
  pre?: Data,
  post?: Data,
  simulation?: Data,
): ParticipantDocument {
  const state = freshLearning();
  state.assessmentVersions = { pretest: null, posttest: null };
  state.assessmentRevisions = { pretest: 0, posttest: 0 };
  const attempts = { pretest: pre, posttest: post };
  for (const kind of ['pretest', 'posttest'] as const) {
    const attempt = attempts[kind];
    const completed = millis(attempt?.completedAt) !== null || millis(progress[kind + 'CompletedAt']) !== null;
    state[kind === 'pretest' ? 'pre' : 'post'] = completed
      ? typeof attempt?.score === 'number'
        ? attempt.score
        : typeof record(attempt?.submission).knowledgeScore === 'number'
          ? Number(record(attempt?.submission).knowledgeScore)
          : 0
      : null;
    if (
      completed &&
      typeof attempt?.score !== 'number' &&
      typeof record(attempt?.submission).knowledgeScore !== 'number'
    )
      state.scoresRedacted = true;
    state.assessmentVersions![kind] = typeof attempt?.instrumentVersion === 'string' ? attempt.instrumentVersion : null;
    state.assessmentRevisions![kind] = typeof attempt?.revision === 'number' ? attempt.revision : 0;
    if (
      attempt &&
      (attempt.instrumentVersion === assessmentInstrument.version ||
        attempt.instrumentVersion === knowledgeOnlyVersion ||
        attempt.instrumentVersion === previousInstrumentVersion)
    ) {
      for (const [index, question] of assessmentInstrument.questions.entries()) {
        if (question.section === 'attitude' && attempt.instrumentVersion !== assessmentInstrument.version) continue;
        const option = record(attempt.answers)[question.id];
        if (typeof option === 'string' && option.startsWith(question.id + '-')) {
          const answer = Number(option.slice(question.id.length + 1));
          if (Number.isInteger(answer) && answer >= 0 && answer < question.options.length)
            state.drafts[kind]![index] = answer;
        }
      }
      if (completed && attempt.submission)
        state.submissions[kind] = attempt.submission as LearningState['submissions'][AssessmentType];
    }
  }
  for (const kind of ['module', 'video'] as const) {
    state.media[kind] = millis(progress[kind + 'CompletedAt']) !== null;
    const at = iso(progress[kind + 'CompletedAt']);
    if (at) state.mediaConfirmedAt[kind] = at;
  }
  state.posttestStarted = millis(post?.startedAt) !== null || (state.assessmentRevisions?.posttest ?? 0) > 0;
  state.ai =
    progress.simulationDecision === 'completed'
      ? 'completed'
      : progress.simulationDecision === 'skipped'
        ? 'skipped'
        : 'pending';
  state.aiDecidedAt = iso(progress.simulationDecisionAt) ?? iso(progress.simulationCompletedAt);
  const schedule = millis(progress.posttestAvailableAt);
  state.schedule = schedule === null ? '' : new Date(schedule + 7 * 3600000).toISOString().slice(0, 19) + '+07:00';
  state.flipbook = (progress.ionicFlipbook as LearningState['flipbook']) ?? null;
  state.scenario = simulation?.scenarioId === 'sinta' ? 0 : simulation?.scenarioId === 'dimas' ? 1 : null;
  const messages = Array.isArray(simulation?.messages) ? (simulation.messages as { role: string; text: string }[]) : [];
  // Opening is rendered separately by Ionic; canonical transcript retains it unchanged.
  state.chat = messages
    .filter((m, i) => !(i === 0 && m.role === 'model'))
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));
  state.simulationFeedback = (simulation?.feedback as LearningState['simulationFeedback']) ?? null;
  state.lastTurnId = typeof simulation?.ionicLastTurnId === 'string' ? simulation.ionicLastTurnId : null;
  const busyUntil = millis(simulation?.busyUntil);
  const lease = record(simulation?.ionicPendingTurn);
  return {
    id: uid,
    name: typeof user.displayName === 'string' ? user.displayName : 'Peserta',
    email: typeof user.email === 'string' ? user.email : '',
    learning: state,
    progress,
    attempts,
    simulation,
    pendingTurn:
      busyUntil && busyUntil > Date.now()
        ? {
            id: typeof lease.id === 'string' ? lease.id : '',
            hash: typeof lease.hash === 'string' ? lease.hash : '',
            until: busyUntil,
          }
        : null,
    turnReceipts: record(simulation?.ionicTurnReceipts) as Record<string, string>,
    aiAttempts: typeof simulation?.requestCount === 'number' ? simulation.requestCount : 0,
    aiLastAttempt: millis(simulation?.ionicLastAttemptAt) ?? 0,
    scheduleAudit: Array.isArray(progress.ionicScheduleAudit)
      ? (progress.ionicScheduleAudit as ParticipantDocument['scheduleAudit'])
      : [],
  };
}
export function participantRef(uid: string): DocumentReference {
  return adminServices().db.collection('users').doc(documentId(uid));
}
export function progressRef(uid: string): DocumentReference {
  return adminServices().db.collection('progress').doc(documentId(uid));
}
export function attemptRef(uid: string, kind: AssessmentType): DocumentReference {
  return adminServices().db.collection('assessments').doc(documentId(uid)).collection('attempts').doc(kind);
}
export function simulationRef(uid: string, practiceId?: string): DocumentReference {
  const id = practiceId ? 'practice-' + documentId(practiceId) : 'current';
  return adminServices().db.collection('simulationAttempts').doc(documentId(uid)).collection('attempts').doc(id);
}
export function posttestSettingsRef(): DocumentReference {
  return adminServices().db.collection('settings').doc('posttest');
}
export async function readPosttestSettings(tx?: Transaction): Promise<PosttestSettings> {
  const ref = posttestSettingsRef();
  const snapshot = tx ? await tx.get(ref) : await ref.get();
  if (!snapshot.exists) return { ...defaultPosttestSettings };
  const data = snapshot.data();
  if (typeof data?.immediate !== 'boolean' || !Number.isSafeInteger(data.revision) || data.revision < 0)
    throw new HttpError(500, 'Pengaturan posttest tidak valid.');
  return { immediate: data.immediate, revision: data.revision };
}
export async function readParticipant(
  uid: string,
  tx?: Transaction,
  session?: 'latest' | { practiceId: string },
  settings?: PosttestSettings,
): Promise<ParticipantDocument> {
  const refs = [
    participantRef(uid),
    progressRef(uid),
    attemptRef(uid, 'pretest'),
    attemptRef(uid, 'posttest'),
    simulationRef(uid, typeof session === 'object' ? session.practiceId : undefined),
  ];
  const docs = await Promise.all(refs.map((ref) => (tx ? tx.get(ref) : ref.get())));
  if (!docs[0]!.exists) throw new HttpError(404, 'Profil belum tersedia. Silakan login kembali.');
  const progress = docs[1]!.data() ?? {};
  let simulation = docs[4]!.data();
  let practiceId = typeof session === 'object' ? session.practiceId : undefined;
  // Admin and research decisions always use the original transcript. Respondents resume their latest practice.
  if (
    session === 'latest' &&
    progress.simulationDecision === 'completed' &&
    typeof progress.ionicPracticeId === 'string'
  ) {
    const ref = simulationRef(uid, progress.ionicPracticeId);
    const practice = tx ? await tx.get(ref) : await ref.get();
    if (practice.exists) {
      practiceId = progress.ionicPracticeId;
      simulation = practice.data();
    }
  }
  const participant = canonicalParticipant(
    uid,
    docs[0]!.data()!,
    progress,
    docs[2]!.data(),
    docs[3]!.data(),
    simulation,
  );
  applyPosttestSettings(participant.learning, settings ?? await readPosttestSettings(tx));
  if (practiceId) participant.learning.practiceId = practiceId;
  return participant;
}
export function publicParticipant(doc: ParticipantDocument): Participant {
  return { id: doc.id, name: doc.name, email: doc.email, learning: doc.learning };
}
export async function ensureParticipant(token: DecodedIdToken, _ref: DocumentReference): Promise<LearningState> {
  const { db } = adminServices();
  await db.runTransaction(async (tx) => {
    const user = participantRef(token.uid),
      progress = progressRef(token.uid);
    const [u, p] = await Promise.all([tx.get(user), tx.get(progress)]);
    const now = Timestamp.now();
    if (!u.exists)
      tx.create(user, {
        uid: token.uid,
        displayName: typeof token.name === 'string' ? token.name.slice(0, 200) : null,
        email: token.email ?? '',
        role: 'respondent',
        createdAt: now,
        lastActiveAt: now,
      });
    else tx.update(user, { lastActiveAt: now });
    if (!p.exists)
      tx.create(progress, { moduleReadUnitIds: [], simulationDecision: 'not_decided', createdAt: now, updatedAt: now });
  });
  return (await readParticipant(token.uid)).learning;
}
/** Writes only fields owned by this action. Existing timestamps, legacy attempts and module units survive. */
export function writeLearning(
  tx: Transaction,
  doc: ParticipantDocument,
  state: LearningState,
  action: LearningAction,
): void {
  const now = Timestamp.now();
  const update: Data = { updatedAt: now };
  if (action.action === 'startAssessment' || action.action === 'answer' || action.action === 'submit') {
    const kind = action.type,
      old = doc.attempts[kind];
    if (millis(old?.completedAt) !== null || millis(doc.progress[kind + 'CompletedAt']) !== null) return;
    if (
      old &&
      old.instrumentVersion !== assessmentInstrument.version &&
      old.instrumentVersion !== knowledgeOnlyVersion &&
      old.instrumentVersion !== previousInstrumentVersion
    )
      throw new HttpError(
        409,
        'Draf instrumen lama dipertahankan. Hubungi peneliti sebelum melanjutkan evaluasi versi baru.',
      );
    if (action.action !== 'startAssessment' && action.revision !== (old?.revision ?? 0))
      throw new HttpError(409, 'Jawaban berubah di tab lain. Muat ulang sebelum melanjutkan.');
    const answers = Object.fromEntries(
      Object.entries(state.drafts[kind] ?? {}).map(([index, answer]) => {
        const id = assessmentInstrument.questions[Number(index)]!.id;
        return [id, id + '-' + answer];
      }),
    );
    const submission = state.submissions[kind];
    const attempt = {
      kind,
      instrumentVersion: assessmentInstrument.version,
      answers,
      startedAt: old?.startedAt ?? now,
      completedAt: submission ? Timestamp.fromDate(new Date(submission.submittedAt)) : null,
      score: submission?.knowledgeScore ?? null,
      correctCount: submission?.knowledgeCorrect ?? null,
      questionCount: assessmentInstrument.questions.length,
      revision: Number(old?.revision ?? 0) + 1,
      updatedAt: now,
      ...(submission ? { submission } : {}),
    };
    // Replace the answers map as a unit so retired items cannot reappear after a draft upgrade.
    tx.set(attemptRef(doc.id, kind), attempt, { mergeFields: Object.keys(attempt) });
    if (submission) update[kind + 'CompletedAt'] = now;
  } else if (action.action === 'flipbook' || action.action === 'complete') {
    if (state.flipbook) update.ionicFlipbook = state.flipbook;
    if (action.action === 'complete') {
      update[action.kind + 'CompletedAt'] = doc.progress[action.kind + 'CompletedAt'] ?? now;
      if (state.media.module && state.media.video)
        update.allMaterialsCompletedAt = doc.progress.allMaterialsCompletedAt ?? now;
    }
  } else {
    update.simulationDecision = state.ai;
    update.simulationDecisionAt = doc.progress.simulationDecisionAt ??
      (state.aiDecidedAt ? Timestamp.fromDate(new Date(state.aiDecidedAt)) : now);
    if (state.ai === 'completed') {
      if (!doc.simulation?.feedback) throw new HttpError(409, 'Umpan balik simulasi belum tersedia.');
      update.simulationCompletedAt = doc.progress.simulationCompletedAt ?? now;
      tx.set(simulationRef(doc.id), { completedAt: doc.simulation.completedAt ?? now }, { merge: true });
    }
  }
  tx.set(progressRef(doc.id), update, { merge: true });
}
export async function listParticipants(cursor: unknown, settings: PosttestSettings): Promise<{ people: Participant[]; cursor: string | null }> {
  const { db } = adminServices();
  const adminSnapshot = await db.collection('admins').get();
  const adminIds = new Set(adminSnapshot.docs.map((entry) => entry.id));
  let query = db.collection('users').orderBy(FieldPath.documentId());
  if (cursor !== undefined && cursor !== null && cursor !== '') query = query.startAfter(documentId(cursor));

  const eligible: string[] = [];
  let hasMore = false;
  while (!hasMore) {
    const snapshot = await query.limit(100).get();
    if (snapshot.empty) break;
    for (const entry of snapshot.docs) {
      if (adminIds.has(entry.id)) continue;
      eligible.push(entry.id);
      if (eligible.length > 100) {
        hasMore = true;
        break;
      }
    }
    if (hasMore) break;
    if (snapshot.size < 100) break;
    query = query.startAfter(snapshot.docs.at(-1)!.id);
  }

  const page = eligible.slice(0, 100);
  return {
    people: await Promise.all(page.map(async (uid) => publicParticipant(await readParticipant(uid, undefined, undefined, settings)))),
    cursor: hasMore ? page.at(-1)! : null,
  };
}
