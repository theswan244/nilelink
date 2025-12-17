export interface QueueItem {
    id: string;
    priority: number;
    data: unknown;
    timestamp: Date;
}
export declare class PriorityQueue {
    private items;
    enqueue(item: QueueItem): void;
    dequeue(): QueueItem | undefined;
    peek(): QueueItem | undefined;
    isEmpty(): boolean;
    size(): number;
    clear(): void;
}
//# sourceMappingURL=queue.d.ts.map