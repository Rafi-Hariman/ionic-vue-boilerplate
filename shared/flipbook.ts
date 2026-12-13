export interface FlipbookProgress {
  page: number;
  total: number;
  visited: number[];
  missions: number[];
}
export interface FlipbookLog {
  type: 'page' | 'mission';
  value: number;
  at: string;
}
export interface FlipbookSession {
  progress: FlipbookProgress;
  logs: FlipbookLog[];
}
export function parseFlipbookProgress(value: unknown): FlipbookProgress | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (!Number.isInteger(p.total) || Number(p.total) < 1 || Number(p.total) > 500) return null;
  const total = Number(p.total);
  const valid = (n: unknown, max: number): n is number => Number.isInteger(n) && Number(n) >= 1 && Number(n) <= max;
  if (!valid(p.page, total) || !Array.isArray(p.visited) || !Array.isArray(p.missions)) return null;
  if (!p.visited.every((n: unknown) => valid(n, total)) || !p.missions.every((n: unknown) => valid(n, 5))) return null;
  return { page: p.page, total, visited: [...new Set<number>(p.visited)], missions: [...new Set<number>(p.missions)] };
}
