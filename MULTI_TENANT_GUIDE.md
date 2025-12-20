# Multi-Tenant Architecture Guide

## Overview

NileLink implements a robust multi-tenant architecture with complete data isolation at the database level using PostgreSQL Row-Level Security (RLS). This ensures that tenant data is completely isolated and cannot be accessed by other tenants, even in the event of application-level bugs.

## Architecture Components

### 1. Database Schema

All domain tables include a `tenant_id` column with:
- Foreign key reference to `tenants` table
- Indexed for performance
- Required field (NOT NULL)
- Included in all audit logs

### 2. Row-Level Security (RLS)

RLS policies are enabled on all tenant-scoped tables. These policies automatically filter queries based on the current session's tenant context.

**Key Features:**
- Database-level enforcement (cannot be bypassed)
- Automatic filtering on all SELECT, INSERT, UPDATE, DELETE operations
- Uses session variables for tenant context
- Zero application code changes needed once context is set

### 3. Tenant Context Flow

```
Client Request → API Gateway → Auth Middleware → Tenant Middleware → Service → Database
                                      ↓                    ↓
                                  Verify JWT        Extract tenant_id
                                                   Set x-tenant-id header
```

## Implementation Guide

### Backend Services

#### Setting Tenant Context

Every backend service should set the tenant context before executing queries:

```typescript
import { withTenantContext } from '@nilelink/db';
import { getTenantId } from '@nilelink/shared';

// In your controller
async function getOrders(req: Request, res: Response) {
  const tenantId = getTenantId(req);
  
  if (!tenantId) {
    return res.status(401).json({ error: 'No tenant context' });
  }
  
  // Execute queries with tenant context
  const orders = await withTenantContext(
    tenantId,
    async (db) => {
      return await db`
        SELECT * FROM pos_orders
        WHERE status = 'pending'
      `;
    }
  );
  
  // RLS automatically filters to only show this tenant's orders
  res.json({ orders });
}
```

#### Alternative: Manual Context Setting

```typescript
import { setTenantContext, getDatabase } from '@nilelink/db';

async function getProducts(tenantId: string) {
  // Set context for the session
  await setTenantContext(tenantId);
  
  const db = getDatabase();
  
  // All subsequent queries are automatically filtered
  const products = await db`SELECT * FROM products`;
  
  return products; // Only this tenant's products
}
```

### Frontend Applications

The frontend doesn't need to worry about tenant context - it's automatically extracted from the JWT token by the API Gateway.

**What you need:**
1. Valid JWT token (obtained from login)
2. Token must contain `tenantId` in payload
3. Send token in Authorization header

```typescript
// Example API call
const response = await fetch('/api/v1/orders', {
  headers: {
    'Authorization': `Bearer ${token}`, // Gateway extracts tenant from this
    'Content-Type': 'application/json',
  },
});
```

## Database Setup

### Apply RLS Migration

```bash
# Run the RLS migration
psql $DATABASE_URL -f infrastructure/db/migrations/002_enable_rls.sql
```

### Verify RLS is Enabled

```sql
-- Check RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND rowsecurity = true;

-- Check policies
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';
```

### Testing RLS

```sql
-- Set tenant context
SELECT set_config('app.current_tenant_id', '550e8400-e29b-41d4-a716-446655440000', false);

-- Query will only return data for this tenant
SELECT * FROM pos_orders;

-- Change tenant
SELECT set_config('app.current_tenant_id', '7c9e6679-7425-40de-944b-e07fc1f90ae7', false);

-- Now you'll see different tenant's data
SELECT * FROM pos_orders;
```

## Security Considerations

### ✅ What's Protected

- **Database-level isolation**: RLS policies cannot be bypassed at application level
- **Automatic filtering**: All queries are automatically scoped to tenant
- **Audit trail**: All tenant context included in audit logs
- **Token-based**: Tenant ID comes from signed JWT (tamper-proof)

### ⚠️ Important Notes

1. **Always set tenant context**: Queries without context will return no results
2. **Service-to-service calls**: Must forward `x-tenant-id` header
3. **Admin operations**: May need to bypass RLS for cross-tenant queries
4. **Connection pooling**: Each query needs to set context (handled by `withTenantContext`)

### 🔒 Best Practices

1. **Never accept tenant_id from client**: Always extract from JWT
2. **Use middleware**: Let API Gateway handle tenant extraction
3. **Wrap all queries**: Use `withTenantContext()` helper
4. **Test isolation**: Verify queries don't leak data
5. **Audit regularly**: Monitor cross-tenant access attempts

## API Gateway Configuration

The API Gateway automatically:
1. Validates JWT token (auth middleware)
2. Extracts tenant ID from token (tenant middleware)
3. Adds `x-tenant-id` header for downstream services
4. Rejects requests without valid tenant context

## Tenant Management

### Creating a New Tenant

```typescript
// In Identity Service or Admin tool
const tenant = await db`
  INSERT INTO tenants (name, domain, status, settings)
  VALUES (
    'Acme Corp',
    'acme.nilelink.app',
    'active',
    '{"features": {"offlineMode": true}}'
  )
  RETURNING *
`;
```

### Tenant Settings

Tenants can have custom settings:

```typescript
interface TenantSettings {
  branding?: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };
  features?: {
    offlineMode?: boolean;
    webPayments?: boolean;
    multiCurrency?: boolean;
  };
  limits?: {
    maxUsers?: number;
    maxBranches?: number;
    maxProducts?: number;
  };
}
```

## Scaling Strategy

### Current: Single Database (Row-Level Security)

**Pros:**
- Cost-efficient
- Simple management
- Easy cross-tenant analytics
- Shared resources

**Cons:**
- Shared database limits
- One tenant can't have isolated backups
- Schema changes affect all tenants

### Future: Database per Tenant (High Isolation)

For high-value customers or compliance requirements:

**Pros:**
- Complete isolation
- Independent scaling
- Tenant-specific backups
- Custom schema per tenant

**Cons:**
- Higher operational cost
- More complex management
- Harder to do cross-tenant analytics

### Migration Path

The current RLS-based approach can be migrated to database-per-tenant by:
1. Exporting tenant data
2. Creating new database
3. Importing data
4. Updating connection routing

## Troubleshooting

### Query returns no results

```typescript
// Check if tenant context is set
const tenantId = await db`SELECT current_setting('app.current_tenant_id', true)`;
console.log('Current tenant:', tenantId);

// Make sure to set context before querying
await setTenantContext(tenantId);
```

### Cross-tenant data leak detected

```typescript
// Check RLS is enabled
const rlsStatus = await db`
  SELECT tablename, rowsecurity 
  FROM pg_tables 
  WHERE schemaname = 'public' AND tablename = 'pos_orders'
`;

// Verify policy exists
const policies = await db`
  SELECT * FROM pg_policies 
  WHERE tablename = 'pos_orders'
`;
```

### Performance issues

```typescript
// Ensure tenant_id is indexed
const indexes = await db`
  SELECT indexname, indexdef 
  FROM pg_indexes 
  WHERE tablename = 'pos_orders' 
    AND indexdef LIKE '%tenant_id%'
`;

// Check query plan includes tenant_id filter
EXPLAIN ANALYZE SELECT * FROM pos_orders WHERE status = 'pending';
```

## Testing Multi-Tenancy

### Unit Tests

```typescript
import { withTenantContext } from '@nilelink/db';

describe('Order Service', () => {
  const tenant1 = 'tenant-1-uuid';
  const tenant2 = 'tenant-2-uuid';
  
  it('should only return tenant-specific orders', async () => {
    // Create orders for tenant 1
    await withTenantContext(tenant1, async (db) => {
      await db`INSERT INTO pos_orders (tenant_id, order_number) VALUES (${tenant1}, 'ORDER-1')`;
    });
    
    // Create orders for tenant 2
    await withTenantContext(tenant2, async (db) => {
      await db`INSERT INTO pos_orders (tenant_id, order_number) VALUES (${tenant2}, 'ORDER-2')`;
    });
    
    // Query as tenant 1
    const orders1 = await withTenantContext(tenant1, async (db) => {
      return await db`SELECT * FROM pos_orders`;
    });
    
    expect(orders1.length).toBe(1);
    expect(orders1[0].order_number).toBe('ORDER-1');
    
    // Query as tenant 2
    const orders2 = await withTenantContext(tenant2, async (db) => {
      return await db`SELECT * FROM pos_orders`;
    });
    
    expect(orders2.length).toBe(1);
    expect(orders2[0].order_number).toBe('ORDER-2');
  });
});
```

## Monitoring & Audit

### Tenant Access Logs

All queries are logged with tenant context in `audit_logs` table:

```sql
SELECT 
  tenant_id,
  table_name,
  operation,
  user_id,
  created_at
FROM audit_logs
WHERE tenant_id = 'specific-tenant-uuid'
ORDER BY created_at DESC
LIMIT 100;
```

### Cross-Tenant Access Attempts

```sql
-- Should never return results (indicates bug or attack)
SELECT * FROM audit_logs
WHERE tenant_id != current_setting('app.current_tenant_id')::uuid;
```

## Summary

✅ **Implemented:**
- Row-Level Security on all tables
- Tenant context middleware
- Automatic tenant extraction from JWT
- Database helper functions
- API Gateway integration
- Audit logging

✅ **Benefits:**
- Complete data isolation
- Database-level enforcement
- Tamper-proof (signed JWT)
- Zero application-level tenant filtering needed
- Automatic cross-tenant protection

✅ **Next Steps:**
- Enable RLS on production database
- Test tenant isolation thoroughly
- Monitor audit logs for violations
- Document tenant onboarding process
