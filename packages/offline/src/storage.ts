// Local storage abstraction for offline-first

export interface LocalStorage {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

export class IndexedDBStorage implements LocalStorage {
  private dbName = 'nilelink_db';
  private version = 1;

  async get<T>(key: string): Promise<T | null> {
    // Placeholder for IndexedDB implementation
    if (typeof window !== 'undefined' && window.localStorage) {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    }
    return null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  async remove(key: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(key);
    }
  }

  async clear(): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.clear();
    }
  }

  async keys(): Promise<string[]> {
    if (typeof window !== 'undefined' && window.localStorage) {
      return Object.keys(localStorage);
    }
    return [];
  }
}

export class SQLiteStorage implements LocalStorage {
  // For Node.js environments (services)
  async get<T>(key: string): Promise<T | null> {
    // Placeholder for SQLite implementation
    return null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    // Placeholder
  }

  async remove(key: string): Promise<void> {
    // Placeholder
  }

  async clear(): Promise<void> {
    // Placeholder
  }

  async keys(): Promise<string[]> {
    return [];
  }
}

