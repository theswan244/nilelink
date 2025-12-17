import postgres from 'postgres';
export declare function getDatabase(): postgres.Sql<{}>;
export declare function closeDatabase(): Promise<void>;
export declare function setTenantContext(tenantId: string, userId?: string): postgres.Sql<{}>;
//# sourceMappingURL=client.d.ts.map