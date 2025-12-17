"use strict";
// Local storage abstraction for offline-first
Object.defineProperty(exports, "__esModule", { value: true });
exports.SQLiteStorage = exports.IndexedDBStorage = void 0;
class IndexedDBStorage {
    dbName = 'nilelink_db';
    version = 1;
    async get(key) {
        // Placeholder for IndexedDB implementation
        if (typeof window !== 'undefined' && window.localStorage) {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : null;
        }
        return null;
    }
    async set(key, value) {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(key, JSON.stringify(value));
        }
    }
    async remove(key) {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem(key);
        }
    }
    async clear() {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.clear();
        }
    }
    async keys() {
        if (typeof window !== 'undefined' && window.localStorage) {
            return Object.keys(localStorage);
        }
        return [];
    }
}
exports.IndexedDBStorage = IndexedDBStorage;
class SQLiteStorage {
    // For Node.js environments (services)
    async get(key) {
        // Placeholder for SQLite implementation
        return null;
    }
    async set(key, value) {
        // Placeholder
    }
    async remove(key) {
        // Placeholder
    }
    async clear() {
        // Placeholder
    }
    async keys() {
        return [];
    }
}
exports.SQLiteStorage = SQLiteStorage;
//# sourceMappingURL=storage.js.map