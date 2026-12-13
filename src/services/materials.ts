import { requireDemoService } from './core/demo';
import { delay, hasPretest, readDatabase, requireRespondent, writeDatabase } from './mock/database';

import type { Material, MaterialProgress } from '@/types';

export interface MaterialsService {
  list(): Promise<Material[]>;
  get(userId: string, materialId: string): Promise<Material>;
  progress(userId: string): Promise<MaterialProgress[]>;
  complete(userId: string, materialId: string): Promise<MaterialProgress>;
}

export const materialsService: MaterialsService = {
  async list() {
    requireDemoService();
    await delay();
    return readDatabase().materials;
  },
  async get(userId, materialId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    if (!hasPretest(db, userId)) throw new Error('Selesaikan pre-test terlebih dahulu.');
    const material = db.materials.find((item) => item.id === materialId);
    if (!material) throw new Error('Materi tidak ditemukan.');
    return material;
  },
  async progress(userId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    return db.progress.filter((item) => item.userId === userId);
  },
  async complete(userId, materialId) {
    requireDemoService();
    await delay();
    const db = readDatabase();
    requireRespondent(db, userId);
    if (!hasPretest(db, userId)) throw new Error('Selesaikan pre-test terlebih dahulu.');
    if (!db.materials.some((item) => item.id === materialId)) throw new Error('Materi tidak ditemukan.');
    const existing = db.progress.find((item) => item.userId === userId && item.materialId === materialId);
    if (existing) return existing;
    const progress = { userId, materialId, completedAt: new Date().toISOString() };
    db.progress.push(progress);
    writeDatabase(db);
    return progress;
  },
};
