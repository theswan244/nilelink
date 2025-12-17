import type { EntityId, TenantId } from '@nilelink/types';
export declare function generateId(): EntityId;
export declare function isValidId(id: string): boolean;
export declare function isValidTenantId(tenantId: TenantId): boolean;
export declare function formatCurrency(amount: number, currency?: string, locale?: string): string;
export declare function formatDate(date: Date | string, locale?: string): string;
export declare function formatDateTime(date: Date | string, locale?: string): string;
export declare function sleep(ms: number): Promise<void>;
export declare function retry<T>(fn: () => Promise<T>, maxRetries?: number, delay?: number): Promise<T>;
export declare function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void;
export declare function throttle<T extends (...args: unknown[]) => unknown>(fn: T, limit: number): (...args: Parameters<T>) => void;
//# sourceMappingURL=index.d.ts.map