import type { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
    tenantId: string;
    permissions: string[];
  };
}

export function authenticate(req: any, res: any, next: NextFunction): void {
  try {
    // Basic auth middleware stub for now
    // In production, validate JWT tokens
    const authHeader = req.headers?.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    // For now, accept any token and set a basic user
    req.user = {
      userId: 'system',
      email: 'system@nilelink.io',
      role: 'system',
      tenantId: 'default',
      permissions: ['*'],
    };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' });
  }
}
