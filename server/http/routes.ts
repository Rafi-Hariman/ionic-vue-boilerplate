import type { HttpMethod } from '../../shared/contracts/api.js';
import { parseFlipbookProgress } from '../../shared/flipbook.js';
import type { LearningAction } from '../../shared/learning.js';

import { HttpError } from './errors.js';
import { text } from './validation.js';

interface Route {
  method: HttpMethod;
  actions: readonly string[];
}
export const routes = {
  profile: { method: 'POST', actions: ['profile'] },
  learning: { method: 'GET', actions: ['load'] },
  'assessments/start': { method: 'POST', actions: ['startAssessment'] },
  'assessments/answers': { method: 'PUT', actions: ['answer'] },
  'assessments/submissions': { method: 'POST', actions: ['submit'] },
  'learning/media': { method: 'PUT', actions: ['complete'] },
  'learning/flipbook': { method: 'PUT', actions: ['flipbook'] },
  'simulation/turns': { method: 'POST', actions: ['simulationSend'] },
  'simulation/decision': { method: 'PUT', actions: ['simulationSkip', 'simulationComplete'] },
  'admin/participants': { method: 'GET', actions: ['adminList'] },
  'admin/settings': { method: 'GET', actions: ['adminSettings'] },
  'admin/posttest-mode': { method: 'PUT', actions: ['posttestMode'] },
  'admin/schedule': { method: 'PUT', actions: ['schedule'] },
} as const satisfies Record<string, Route>;
export function resolveRoute(resource: string, method: string): Route {
  if (!Object.prototype.hasOwnProperty.call(routes, resource)) throw new HttpError(404, 'Layanan tidak ditemukan.');
  const route: Route = routes[resource as keyof typeof routes];
  if (route.method !== method) throw new HttpError(405, 'Metode tidak didukung.');
  return route;
}
export function commandForRoute(route: Route, body: Record<string, unknown>): Record<string, unknown> {
  const action = route.actions.length === 1 ? route.actions[0]! : text(body.action, 40);
  if (!route.actions.includes(action) || (body.action !== undefined && body.action !== action))
    throw new HttpError(400, 'Aksi tidak sesuai layanan.');
  return { ...body, action };
}
export function parseLearningAction(body: Record<string, unknown>): LearningAction {
  const action = body.action;
  if (action === 'answer' || action === 'submit' || action === 'startAssessment') {
    if (body.type !== 'pretest' && body.type !== 'posttest') throw new HttpError(400, 'Jenis evaluasi tidak valid.');
    const instrumentVersion = text(body.instrumentVersion, 128);
    const revision =
      typeof body.revision === 'number' && Number.isInteger(body.revision) && body.revision >= 0
        ? body.revision
        : undefined;
    if (action === 'answer') {
      if (typeof body.index !== 'number' || typeof body.answer !== 'number')
        throw new HttpError(400, 'Pilihan jawaban tidak valid.');
      return { action, type: body.type, instrumentVersion, revision, index: body.index, answer: body.answer };
    }
    return { action, type: body.type, instrumentVersion, revision };
  }
  if (action === 'simulationSkip' || action === 'simulationComplete') return { action };
  if (action === 'flipbook' || action === 'complete') {
    const progress = parseFlipbookProgress(body.progress);
    if (action === 'flipbook') {
      if (!progress) throw new HttpError(400, 'Progres buku tidak valid.');
      return { action, progress };
    }
    if ((body.kind !== 'module' && body.kind !== 'video') || body.confirmed !== true)
      throw new HttpError(400, 'Konfirmasi media tidak valid.');
    if (body.kind === 'module' && !progress) throw new HttpError(400, 'Progres buku tidak valid.');
    return { action, kind: body.kind, confirmed: true, ...(progress ? { progress } : {}) };
  }
  throw new HttpError(400, 'Aksi tidak dikenal.');
}
