// Multi-tenant context types
// Note: Tenant entity is defined in domain/index.ts

export interface TenantContext {
  tenantId: string;
}

export interface TenantRequest extends Request {
  tenant: TenantContext;
}
