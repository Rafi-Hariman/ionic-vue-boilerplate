import type { Material, MaterialProgress, Submission, Survey, User } from '@/types';

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}
function uniqueIds(values: { id: string }[]): boolean {
  return new Set(values.map((value) => value.id)).size === values.length;
}

export function isUser(value: unknown): value is User {
  return (
    record(value) &&
    text(value.id) &&
    text(value.name) &&
    text(value.email) &&
    (value.role === 'admin' || value.role === 'respondent') &&
    (value.consentAt === null || text(value.consentAt))
  );
}
export function isMaterial(value: unknown): value is Material {
  return (
    record(value) &&
    text(value.id) &&
    text(value.title) &&
    text(value.category) &&
    text(value.body) &&
    positive(value.minutes) &&
    (value.imageUrl === undefined || typeof value.imageUrl === 'string') &&
    (value.videoUrl === undefined || typeof value.videoUrl === 'string')
  );
}
export function isSurvey(value: unknown): value is Survey {
  if (
    !record(value) ||
    !text(value.id) ||
    !text(value.title) ||
    !positive(value.minutes) ||
    (value.type !== 'pretest' && value.type !== 'posttest') ||
    !Array.isArray(value.questions) ||
    !value.questions.length
  )
    return false;
  const questions = value.questions;
  const valid = questions.every(
    (question: unknown) =>
      record(question) &&
      text(question.id) &&
      text(question.text) &&
      Array.isArray(question.options) &&
      question.options.length >= 2 &&
      question.options.every(
        (option: unknown) =>
          record(option) &&
          text(option.id) &&
          text(option.label) &&
          typeof option.score === 'number' &&
          Number.isFinite(option.score) &&
          option.score >= 0,
      ) &&
      question.options.some((option: { score: number }) => option.score > 0) &&
      uniqueIds(question.options),
  );
  return valid && uniqueIds(questions);
}
export function isSubmission(value: unknown): value is Submission {
  return (
    record(value) &&
    text(value.id) &&
    text(value.userId) &&
    text(value.surveyId) &&
    text(value.submittedAt) &&
    typeof value.score === 'number' &&
    Number.isFinite(value.score) &&
    value.score >= 0 &&
    value.score <= 100 &&
    record(value.answers) &&
    Object.values(value.answers).every((answer) => typeof answer === 'string')
  );
}
export function isProgress(value: unknown): value is MaterialProgress {
  return record(value) && text(value.userId) && text(value.materialId) && text(value.completedAt);
}
export function isCredential(value: unknown): value is { userId: string; digest: string } {
  return record(value) && text(value.userId) && typeof value.digest === 'string' && /^[a-f0-9]{64}$/.test(value.digest);
}
