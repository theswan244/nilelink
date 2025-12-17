export interface Migration {
    up(): Promise<void>;
    down(): Promise<void>;
}
export declare function runMigrations(migrations: Migration[]): Promise<void>;
//# sourceMappingURL=index.d.ts.map