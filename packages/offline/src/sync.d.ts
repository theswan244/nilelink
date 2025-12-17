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
export declare class LocalSyncEngine implements SyncEngine {
    private syncQueue;
    private syncing;
    queue(item: SyncItem): Promise<void>;
    sync(): Promise<void>;
    getPendingItems(): Promise<SyncItem[]>;
    clearCompleted(): Promise<void>;
    private syncItem;
    private removeItem;
    private moveToFailed;
    private persistQueue;
}
//# sourceMappingURL=sync.d.ts.map