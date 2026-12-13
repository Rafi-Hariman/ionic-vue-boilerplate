import { requireDemoService } from './core/demo';
import { canOpenSurvey, delay, readDatabase, requireRespondent, writeDatabase } from './mock/database';
import { storageService } from './storage';

import type { Submission, Survey, SurveyDraft, SurveyItem } from '@/types';
import { calculateScore } from '@/utils/scoring';

export interface SurveysService {
  list(userId: string): Promise<SurveyItem[]>;
  get(userId: string, surveyId: string): Promise<Survey>;
  submissions(userId: string): Promise<Submission[]>;
  submit(userId: string, surveyId: string, answers: Record<string, string>): Promise<Submission>;
  loadDraft(userId: string, surveyId: string): Promise<SurveyDraft | null>;
  saveDraft(userId: string, surveyId: string, draft: SurveyDraft): Promise<void>;
}

const draftKey = (userId: string, surveyId: string): string => `draft:${userId}:${surveyId}`;

function validateDraft(raw: unknown, survey: Survey): SurveyDraft {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !('questionIndex' in raw) ||
    typeof raw.questionIndex !== 'number' ||
    !Number.isInteger(raw.questionIndex) ||
    raw.questionIndex < 0 ||
    raw.questionIndex >= survey.questions.length ||
    !('answers' in raw) ||
    typeof raw.answers !== 'object' ||
    raw.answers === null ||
    Array.isArray(raw.answers)
  ) {
    throw new Error('Draft tidak valid.');
  }
  const answers: Record<string, string> = {};
  for (const [questionId, optionId] of Object.entries(raw.answers)) {
    const question = survey.questions.find((item) => item.id === questionId);
    if (typeof optionId !== 'string' || !question?.options.some((option) => option.id === optionId))
      throw new Error('Jawaban draft tidak valid.');
    answers[questionId] = optionId;
  }
  return { answers, questionIndex: raw.questionIndex };
}

export const surveysService: SurveysService = {
  async list(userId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    return db.surveys.map((survey): SurveyItem => {
      const completed = db.submissions.some((item) => item.userId === userId && item.surveyId === survey.id);
      const status = completed
        ? 'completed'
        : !canOpenSurvey(db, userId, survey)
          ? 'locked'
          : storageService.read(draftKey(userId, survey.id)) !== null
            ? 'draft'
            : 'not-started';
      return { survey, status };
    });
  },
  async get(userId, surveyId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    const survey = db.surveys.find((item) => item.id === surveyId);
    if (!survey) throw new Error('Kuesioner tidak ditemukan.');
    if (!canOpenSurvey(db, userId, survey)) throw new Error('Selesaikan pre-test dan semua materi terlebih dahulu.');
    return survey;
  },
  async submissions(userId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    return db.submissions.filter((item) => item.userId === userId);
  },
  async submit(userId, surveyId, answers) {
    requireDemoService();
    // Snapshot caller-owned answers before the asynchronous boundary.
    const snapshot = { ...answers };
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    const survey = db.surveys.find((item) => item.id === surveyId);
    if (!survey) throw new Error('Kuesioner tidak ditemukan.');
    if (!canOpenSurvey(db, userId, survey)) throw new Error('Tahap kuesioner masih terkunci.');
    if (db.submissions.some((item) => item.userId === userId && item.surveyId === surveyId))
      throw new Error('Kuesioner sudah dikirim.');
    const submission: Submission = {
      id: crypto.randomUUID(),
      userId,
      surveyId,
      answers: snapshot,
      score: calculateScore(survey, snapshot),
      submittedAt: new Date().toISOString(),
    };
    // No await between reading, checking duplicates, and writing this mock transaction.
    const previousDraft = storageService.read(draftKey(userId, surveyId));
    storageService.remove(draftKey(userId, surveyId));
    db.submissions.push(submission);
    try {
      writeDatabase(db);
    } catch (error) {
      if (previousDraft !== null) storageService.write(draftKey(userId, surveyId), previousDraft);
      throw error;
    }
    return structuredClone(submission);
  },
  async loadDraft(userId, surveyId) {
    requireDemoService();
    const survey = await this.get(userId, surveyId);
    const db = readDatabase();
    if (db.submissions.some((item) => item.userId === userId && item.surveyId === surveyId)) {
      storageService.remove(draftKey(userId, surveyId));
      return null;
    }
    const raw = storageService.read(draftKey(userId, surveyId));
    return raw === null ? null : validateDraft(raw, survey);
  },
  async saveDraft(userId, surveyId, draft) {
    requireDemoService();
    const snapshot = structuredClone(draft);
    const survey = await this.get(userId, surveyId);
    if (readDatabase().submissions.some((item) => item.userId === userId && item.surveyId === surveyId))
      throw new Error('Kuesioner sudah dikirim.');
    storageService.write(draftKey(userId, surveyId), validateDraft(snapshot, survey));
  },
};
