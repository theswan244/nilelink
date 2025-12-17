"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
function authenticate(req, res, next) {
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
    }
    catch (error) {
        res.status(401).json({ error: 'Unauthorized' });
    }
}
//# sourceMappingURL=auth.middleware.js.map