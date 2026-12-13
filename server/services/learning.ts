import { assessmentResult } from '../../shared/assessments.js';
import { flipbookPageCount } from '../../shared/content.js';
import {
  applyLearningAction,
  type LearningState,
  type LearningAction,
  type LearningEnvelope,
} from '../../shared/learning.js';
import { requireRespondent, type AuthContext } from '../auth/context.js';
import { adminServices } from '../firebase.js';
import { aiConfigured } from '../gemini.js';
import { HttpError } from '../http/errors.js';
import { readParticipant, writeLearning } from '../repositories/participants.js';

function participantLearning(state: LearningState): LearningState {
  const copy = structuredClone(state);
  copy.scoresRedacted = !!state.scoresRedacted || copy.post === null || copy.pre === null;
  if (copy.scoresRedacted) {
    if (copy.pre !== null) copy.pre = 0;
    if (copy.post !== null) copy.post = 0;
    delete copy.results;
  } else {
    copy.results = {
      pretest: assessmentResult(copy.submissions.pretest),
      posttest: assessmentResult(copy.submissions.posttest),
    };
  }
  copy.submissions = { pretest: null, posttest: null };
  if (copy.pre !== null) copy.drafts.pretest = {};
  if (copy.post !== null) copy.drafts.posttest = {};
  return copy;
}
export function envelope(state: LearningState, admin: boolean): LearningEnvelope {
  return {
    learning: admin ? state : participantLearning(state),
    serverNow: new Date().toISOString(),
    aiAvailable: aiConfigured(),
    scheduleEditsAllowed: false,
  };
}

export async function getLearning(context: AuthContext): Promise<LearningEnvelope> {
  requireRespondent(context);
  return envelope((await readParticipant(context.token.uid, undefined, 'latest')).learning, false);
}
export async function mutateLearning(context: AuthContext, input: LearningAction): Promise<LearningEnvelope> {
  requireRespondent(context);
  const { db } = adminServices();
  const body = input;
  const action = input.action;
  const state = await db.runTransaction(async (tx) => {
    const doc = await readParticipant(context.token.uid, tx);
    if (doc.pendingTurn && doc.pendingTurn.until > Date.now() && action.startsWith('simulation'))
      throw new HttpError(409, 'Tunggu balasan selesai sebelum menentukan pilihan simulasi.');
    let learning: LearningState;
    try {
      learning = applyLearningAction(doc.learning, body as LearningAction, Date.now(), flipbookPageCount, true);
    } catch (cause) {
      throw new HttpError(409, cause instanceof Error ? cause.message : 'Tahap belum sesuai.');
    }
    writeLearning(tx, doc, learning, input);
    return {
      ...learning,
      assessmentVersions: doc.learning.assessmentVersions,
      assessmentRevisions:
        input.action === 'answer' || input.action === 'submit' || input.action === 'startAssessment'
          ? {
              ...doc.learning.assessmentRevisions!,
              [input.type]:
                Number(doc.attempts[input.type]?.revision ?? 0) + (doc.attempts[input.type]?.completedAt ? 0 : 1),
            }
          : doc.learning.assessmentRevisions,
    };
  });
  return envelope(state, false);
}
