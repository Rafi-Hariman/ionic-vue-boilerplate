import { authService } from './auth';
import { requireDemoService } from './core/demo';
import { delay, readDatabase, writeDatabase } from './mock/database';
import { isMaterial, isSurvey } from './mock/validation';

import { runtimeConfig } from '@/config/runtime';
import type { Material, ResultRow, Survey, User } from '@/types';

export interface AdminOverview {
  respondents: number;
  completedPretest: number;
  completedPosttest: number;
}
export interface AdminContent {
  materials: Material[];
  surveys: Survey[];
  lockedSurveyIds: string[];
}
export interface AdminService {
  overview(): Promise<AdminOverview>;
  respondents(): Promise<User[]>;
  results(): Promise<ResultRow[]>;
  content(): Promise<AdminContent>;
  saveMaterial(material: Material): Promise<void>;
  deleteMaterial(id: string): Promise<void>;
  saveSurvey(survey: Survey): Promise<void>;
  deleteSurvey(id: string): Promise<void>;
}

async function authorize(): Promise<void> {
  if (runtimeConfig.designPreview) return;
  await delay();
  if ((await authService.restoreSession())?.role !== 'admin') throw new Error('Akses hanya untuk admin.');
}

export const adminService: AdminService = {
  async overview() {
    requireDemoService();
    const rows = await this.results();
    return {
      respondents: rows.length,
      completedPretest: rows.filter((row) => row.preScore !== null).length,
      completedPosttest: rows.filter((row) => row.postScore !== null).length,
    };
  },
  async respondents() {
    requireDemoService();
    await authorize();
    return readDatabase().users.filter((user) => user.role === 'respondent');
  },
  async results() {
    requireDemoService();
    await authorize();
    const db = readDatabase();
    return db.users
      .filter((user) => user.role === 'respondent')
      .map((user): ResultRow => {
        const scoreFor = (type: Survey['type']): number | null =>
          db.submissions.find(
            (submission) =>
              submission.userId === user.id &&
              db.surveys.some((survey) => survey.id === submission.surveyId && survey.type === type),
          )?.score ?? null;
        const preScore = scoreFor('pretest');
        const postScore = scoreFor('posttest');
        return {
          user,
          preScore,
          postScore,
          difference: preScore === null || postScore === null ? null : postScore - preScore,
        };
      });
  },
  async content() {
    requireDemoService();
    await authorize();
    const db = readDatabase();
    return {
      materials: db.materials,
      surveys: db.surveys,
      lockedSurveyIds: [...new Set(db.submissions.map((item) => item.surveyId))],
    };
  },
  async saveMaterial(material) {
    requireDemoService();
    const snapshot = structuredClone(material);
    await authorize();
    if (!isMaterial(snapshot)) throw new Error('Data materi tidak valid.');
    const db = readDatabase();
    const index = db.materials.findIndex((item) => item.id === snapshot.id);
    if (index < 0) db.materials.push(snapshot);
    else db.materials[index] = snapshot;
    writeDatabase(db);
  },
  async deleteMaterial(id) {
    requireDemoService();
    await authorize();
    const db = readDatabase();
    if (!db.materials.some((item) => item.id === id)) throw new Error('Materi tidak ditemukan.');
    db.materials = db.materials.filter((item) => item.id !== id);
    db.progress = db.progress.filter((item) => item.materialId !== id);
    writeDatabase(db);
  },
  async saveSurvey(survey) {
    requireDemoService();
    const snapshot = structuredClone(survey);
    await authorize();
    if (!isSurvey(snapshot)) throw new Error('Data kuesioner tidak valid.');
    const db = readDatabase();
    if (db.submissions.some((item) => item.surveyId === snapshot.id))
      throw new Error('Soal yang sudah memiliki jawaban tidak dapat diubah.');
    if (db.surveys.some((item) => item.type === snapshot.type && item.id !== snapshot.id))
      throw new Error('Hanya satu kuesioner untuk setiap tahap.');
    const index = db.surveys.findIndex((item) => item.id === snapshot.id);
    if (index < 0) db.surveys.push(snapshot);
    else db.surveys[index] = snapshot;
    writeDatabase(db);
  },
  async deleteSurvey(id) {
    requireDemoService();
    await authorize();
    const db = readDatabase();
    if (!db.surveys.some((item) => item.id === id)) throw new Error('Kuesioner tidak ditemukan.');
    if (db.submissions.some((item) => item.surveyId === id))
      throw new Error('Soal yang sudah memiliki jawaban tidak dapat dihapus.');
    db.surveys = db.surveys.filter((item) => item.id !== id);
    writeDatabase(db);
  },
};
