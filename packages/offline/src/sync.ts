import type { EntityId } from '@nilelink/types';

export interface SyncItem {
  id: EntityId;
  type: string;
  action: 'create' | 'update' | 'delete';
  data: unknown;
  timestamp: Date;
  priority: 'low' | 'normal' | 'high' | 'critical';
  retryCount: number;
  lastError?: string;
}

export interface SyncEngine {
  queue(item: SyncItem): Promise<void>;
  sync(): Promise<void>;
  getPendingItems(): Promise<SyncItem[]>;
  clearCompleted(): Promise<void>;
}

export class LocalSyncEngine implements SyncEngine {
  private syncQueue: SyncItem[] = [];
  private syncing = false;

  async queue(item: SyncItem): Promise<void> {
    this.syncQueue.push(item);
    // Persist to local storage
    await this.persistQueue();
  }

  async sync(): Promise<void> {
    if (this.syncing) return;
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
        } catch (error) {
          item.retryCount++;
          item.lastError = error instanceof Error ? error.message : 'Unknown error';
          if (item.retryCount >= 3) {
            // Move to failed queue
            await this.moveToFailed(item);
          }
        }
      }
    } finally {
      this.syncing = false;
    }
  }

  async getPendingItems(): Promise<SyncItem[]> {
    return this.syncQueue.filter((item) => item.retryCount < 3);
  }

  async clearCompleted(): Promise<void> {
    this.syncQueue = this.syncQueue.filter((item) => item.retryCount >= 3);
    await this.persistQueue();
  }

  private async syncItem(item: SyncItem): Promise<void> {
    // In production, this would make API calls
    // For now, it's a placeholder
    throw new Error('Sync implementation required');
  }

  private async removeItem(id: EntityId): Promise<void> {
    this.syncQueue = this.syncQueue.filter((item) => item.id !== id);
    await this.persistQueue();
  }

  private async moveToFailed(item: SyncItem): Promise<void> {
    // Move to failed queue for manual review
    await this.persistQueue();
  }

  private async persistQueue(): Promise<void> {
    // Persist to IndexedDB or local storage
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('nilelink_sync_queue', JSON.stringify(this.syncQueue));
    }
  }
}

