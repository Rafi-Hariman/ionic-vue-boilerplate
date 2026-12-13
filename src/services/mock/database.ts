import { storageService } from '../storage';


import { demoMaterials, demoSurveys, demoUsers } from './seed';
import { isCredential, isMaterial, isProgress, isSubmission, isSurvey, isUser } from './validation';

import { runtimeConfig } from '@/config/runtime';
import type { Material, MaterialProgress, Submission, Survey, User } from '@/types';

export interface MockDatabase {
  version: 1;
  users: User[];
  credentials: { userId: string; digest: string }[];
  materials: Material[];
  surveys: Survey[];
  submissions: Submission[];
  progress: MaterialProgress[];
}

export async function delay(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 150));
}

export function readDatabase(): MockDatabase {
  const stored = storageService.read('mock-db');
  if (stored === null) {
    return structuredClone({
      version: 1,
      users: demoUsers,
      credentials: [],
      materials: demoMaterials,
      surveys: demoSurveys,
      submissions: [],
      progress: [],
    });
  }
  if (
    typeof stored !== 'object' ||
    !('version' in stored) ||
    stored.version !== 1 ||
    !('users' in stored) ||
    !Array.isArray(stored.users) ||
    !stored.users.every(isUser) ||
    !('credentials' in stored) ||
    !Array.isArray(stored.credentials) ||
    !stored.credentials.every(isCredential) ||
    !('materials' in stored) ||
    !Array.isArray(stored.materials) ||
    !stored.materials.every(isMaterial) ||
    !('surveys' in stored) ||
    !Array.isArray(stored.surveys) ||
    !stored.surveys.every(isSurvey) ||
    !('submissions' in stored) ||
    !Array.isArray(stored.submissions) ||
    !stored.submissions.every(isSubmission) ||
    !('progress' in stored) ||
    !Array.isArray(stored.progress) ||
    !stored.progress.every(isProgress)
  ) {
    throw new Error('Data mock tidak valid.');
  }
  return {
    version: 1,
    users: stored.users,
    credentials: stored.credentials,
    materials: stored.materials,
    surveys: stored.surveys,
    submissions: stored.submissions,
    progress: stored.progress,
  };
}

export function writeDatabase(db: MockDatabase): void {
  storageService.write('mock-db', db);
}

export function requireRespondent(db: MockDatabase, userId: string): User {
  if (runtimeConfig.designPreview && userId === 'design-respondent')
    return {
      id: userId,
      name: 'Peserta Preview',
      email: 'respondent@example.test',
      role: 'respondent',
      consentAt: null,
    };
  const user = db.users.find((item) => item.id === userId && item.role === 'respondent');
  if (!user) throw new Error('Responden tidak ditemukan.');
  return user;
}

export function hasPretest(db: MockDatabase, userId: string): boolean {
  if (runtimeConfig.designPreview) return true;
  return db.surveys
    .filter((survey) => survey.type === 'pretest')
    .some((survey) =>
      db.submissions.some((submission) => submission.userId === userId && submission.surveyId === survey.id),
    );
}

export function canOpenSurvey(db: MockDatabase, userId: string, survey: Survey): boolean {
  if (runtimeConfig.designPreview) return true;
  return (
    survey.type === 'pretest' ||
    (hasPretest(db, userId) &&
      db.materials.every((material) =>
        db.progress.some((item) => item.userId === userId && item.materialId === material.id),
      ))
  );
}
