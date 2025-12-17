"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalSyncEngine = void 0;
class LocalSyncEngine {
    syncQueue = [];
    syncing = false;
    async queue(item) {
        this.syncQueue.push(item);
        // Persist to local storage
        await this.persistQueue();
    }
    async sync() {
        if (this.syncing)
            return;
        this.syncing = true;
        try {
            const items = await this.getPendingItems();
            const sorted = items.sort((a, b) => {
                const priorityOrder = { critical: 0, high: 1, normal: 2, low: 3 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            });
            for (const item of sorted) {
                try {
                    await this.syncItem(item);
                    await this.removeItem(item.id);
                }
                catch (error) {
                    item.retryCount++;
                    item.lastError = error instanceof Error ? error.message : 'Unknown error';
                    if (item.retryCount >= 3) {
                        // Move to failed queue
                        await this.moveToFailed(item);
                    }
                }
            }
        }
        finally {
            this.syncing = false;
        }
    }
    async getPendingItems() {
        return this.syncQueue.filter((item) => item.retryCount < 3);
    }
    async clearCompleted() {
        this.syncQueue = this.syncQueue.filter((item) => item.retryCount >= 3);
        await this.persistQueue();
    }
    async syncItem(item) {
        // In production, this would make API calls
        // For now, it's a placeholder
        throw new Error('Sync implementation required');
    }
    async removeItem(id) {
        this.syncQueue = this.syncQueue.filter((item) => item.id !== id);
        await this.persistQueue();
    }
    async moveToFailed(item) {
        // Move to failed queue for manual review
        await this.persistQueue();
    }
    async persistQueue() {
        // Persist to IndexedDB or local storage
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('nilelink_sync_queue', JSON.stringify(this.syncQueue));
        }
    }
}
exports.LocalSyncEngine = LocalSyncEngine;
//# sourceMappingURL=sync.js.map