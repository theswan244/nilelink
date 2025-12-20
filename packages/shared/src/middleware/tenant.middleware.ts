import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { JWTPayload, TenantContext } from '@nilelink/types';

/**
 * Tenant context middleware
 * Extracts tenant ID from JWT token and attaches to request
 * Ensures all requests are scoped to a specific tenant
 */
export function extractTenant(req: Request, res: Response, next: NextFunction): void {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'No authentication token provided',
        },
      });
      return;
    }

    const token = authHeader.substring(7);
    
    // Decode token (don't verify signature here, that's done by auth middleware)
    // We just need to extract tenant ID
    const decoded = jwt.decode(token) as JWTPayload | null;
    
    if (!decoded || !decoded.tenantId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Token does not contain tenant information',
        },
      });
      return;
    }

    // Attach tenant context to request
    const tenantContext: TenantContext = {
      tenantId: decoded.tenantId,
    };

    (req as any).tenant = tenantContext;
    
    // Also set as header for downstream services
    req.headers['x-tenant-id'] = decoded.tenantId;
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: {
        code: 'TENANT_EXTRACTION_FAILED',
        message: 'Failed to extract tenant context',
      },
    });
  }
}

/**
 * Middleware to extract tenant from custom header (for service-to-service calls)
 */
export function extractTenantFromHeader(req: Request, res: Response, next: NextFunction): void {
  const tenantId = req.headers['x-tenant-id'] as string;
  
  if (!tenantId) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TENANT',
        message: 'No tenant ID provided',
      },
    });
    return;
  }

  const tenantContext: TenantContext = {
    tenantId,
  };

  (req as any).tenant = tenantContext;
  next();
}

/**
 * Get tenant ID from request
 */
export function getTenantId(req: Request): string | null {
  const tenant = (req as any).tenant as TenantContext | undefined;
  return tenant?.tenantId || null;
}

/**
 * Require tenant middleware - ensures tenant context exists
 */
export function requireTenant(req: Request, res: Response, next: NextFunction): void {
  const tenantId = getTenantId(req);
  
  if (!tenantId) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TENANT_CONTEXT',
        message: 'Tenant context is required for this operation',
      },
    });
    return;
  }
  
  next();
}
