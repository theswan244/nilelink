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

/**
 * Set tenant context for the current database session
 * This enables Row-Level Security (RLS) policies to automatically filter queries
 * 
 * @param tenantId - UUID of the tenant
 * @param userId - Optional UUID of the user (for audit trails)
 * @returns Database client with tenant context set
 */
export async function setTenantContext(tenantId: string, userId?: string): Promise<postgres.Sql> {
  const db = getDatabase();
  
  // Set tenant context using Postgres session variables
  // RLS policies use this to filter rows automatically
  await db`SELECT set_config('app.current_tenant_id', ${tenantId}, false)`;
  
  if (userId) {
    await db`SELECT set_config('app.user_id', ${userId}, false)`;
  }
  
  return db;
}

/**
 * Execute a query with tenant context
 * Automatically sets tenant context before executing the query
 * 
 * @param tenantId - UUID of the tenant
 * @param queryFn - Function that executes queries using the database client
 * @returns Result of the query function
 */
export async function withTenantContext<T>(
  tenantId: string,
  queryFn: (db: postgres.Sql) => Promise<T>,
  userId?: string
): Promise<T> {
  const db = await setTenantContext(tenantId, userId);
  return queryFn(db);
}

/**
 * Clear tenant context (useful for admin operations)
 */
export async function clearTenantContext(): Promise<void> {
  const db = getDatabase();
  await db`SELECT set_config('app.current_tenant_id', '', false)`;
  await db`SELECT set_config('app.user_id', '', false)`;
}

