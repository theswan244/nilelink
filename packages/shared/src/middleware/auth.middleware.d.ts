import type { Request, NextFunction } from 'express';
export interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
        role: string;
        tenantId: string;
        permissions: string[];
    };
}
export declare function authenticate(req: any, res: any, next: NextFunction): void;
//# sourceMappingURL=auth.middleware.d.ts.map