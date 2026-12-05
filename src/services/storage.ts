export type StorageScope = 'local' | 'session';
const prefix = 'sehat-bersama:';

function access<T>(scope: StorageScope, action: (storage: Storage) => T): T {
  try {
    return action(scope === 'local' ? window.localStorage : window.sessionStorage);
  } catch {
    throw new Error('Penyimpanan browser tidak tersedia atau datanya rusak. Coba lagi.');
  }
}

export const storageService = {
  read(key: string, scope: StorageScope = 'local'): unknown {
    return access(scope, (storage) => {
      const raw = storage.getItem(prefix + key);
      return raw === null ? null : JSON.parse(raw);
    });
  },
  write(key: string, value: unknown, scope: StorageScope = 'local'): void {
    access(scope, (storage) => storage.setItem(prefix + key, JSON.stringify(value)));
  },
  remove(key: string, scope: StorageScope = 'local'): void {
    access(scope, (storage) => storage.removeItem(prefix + key));
  },
  removePrefix(keyPrefix: string, scope: StorageScope = 'local'): void {
    access(scope, (storage) => {
      const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
      for (const key of keys) if (key?.startsWith(prefix + keyPrefix)) storage.removeItem(key);
    });
  },
};
