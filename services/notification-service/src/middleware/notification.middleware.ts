import type { AuthRequest } from '@nilelink/shared';
import type { NextFunction, Request, Response } from 'express';

export interface NotificationContextRequest extends AuthRequest {
  notificationContext?: {
    tenantId: string;
    userId?: string;
  };
}

export function attachNotificationContext(req: Request, _res: Response, next: NextFunction): void {
  const authReq = req as NotificationContextRequest;

  const headerTenant = req.headers['x-tenant-id'];
  const headerUser = req.headers['x-user-id'];

  const tenantId =
    (Array.isArray(headerTenant) ? headerTenant[0] : headerTenant) ??
    authReq.user?.tenantId ??
    'default';

  const userId = (Array.isArray(headerUser) ? headerUser[0] : headerUser) ?? authReq.user?.userId;

  authReq.notificationContext = { tenantId, userId };
  next();
}
