import postgres from 'postgres';
import { config } from '@nilelink/config';

let sql: postgres.Sql | null = null;

export function getDatabase() {
  if (!sql) {
    sql = postgres(config.database.url, {
      max: config.database.poolSize || 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }
  return sql;
}

export async function closeDatabase() {
  if (sql) {
    await sql.end();
    sql = null;
  }
}

// Helper to set context for multi-tenancy
export function setTenantContext(tenantId: string, userId?: string) {
  const db = getDatabase();
  // This would be used in queries to automatically filter by tenant
  // Implementation depends on your multi-tenant strategy
  return db;
}

