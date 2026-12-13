import type { Participant, LearningAction } from '../learning.js';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
export interface ApiSuccess<T> {
  data: T;
}
export interface ApiFailure {
  error: string;
  code: string;
}
export interface Profile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'respondent';
  consentAt: string | null;
}
export interface ParticipantPage {
  people: Participant[];
  cursor: string | null;
  serverNow: string;
  scheduleEditsAllowed: boolean;
}
export interface ScheduleInput {
  uid: string;
  value: string;
  expectedSchedule: string;
}
export interface SimulationTurnInput {
  practiceId?: string;
  scenario: number;
  message: string;
  requestId: string;
  turn: number;
}
export type TamaraCommand =
  | LearningAction
  | { action: 'profile' | 'load' }
  | { action: 'adminList'; cursor?: string | null }
  | ({ action: 'schedule' } & ScheduleInput)
  | ({ action: 'simulationSend' } & SimulationTurnInput);
