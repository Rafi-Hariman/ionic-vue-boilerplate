export type Role = 'respondent' | 'admin';
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  consentAt: string | null;
}
export interface Material {
  id: string;
  title: string;
  category: string;
  minutes: number;
  body: string;
  imageUrl?: string;
  videoUrl?: string;
}
export interface Option {
  id: string;
  label: string;
  score: number;
}
export interface Question {
  id: string;
  text: string;
  options: Option[];
}
export interface Survey {
  id: string;
  type: 'pretest' | 'posttest';
  title: string;
  minutes: number;
  questions: Question[];
}
export interface Submission {
  id: string;
  userId: string;
  surveyId: string;
  answers: Record<string, string>;
  score: number;
  submittedAt: string;
}
export interface MaterialProgress {
  userId: string;
  materialId: string;
  completedAt: string;
}
export interface SurveyDraft {
  answers: Record<string, string>;
  questionIndex: number;
}
export type SurveyStatus = 'locked' | 'not-started' | 'draft' | 'completed';
export interface SurveyItem {
  survey: Survey;
  status: SurveyStatus;
}
export interface LoginInput {
  email: string;
  password: string;
  remember: boolean;
}
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmation: string;
}
export interface ResultRow {
  user: User;
  preScore: number | null;
  postScore: number | null;
  difference: number | null;
}
