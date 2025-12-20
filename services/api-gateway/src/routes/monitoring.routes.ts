import { Router, type IRouter } from 'express';

import {
  getMetricsHandler,
  getProtectionMetrics,
  resetProtectionMetrics,
} from '../middleware/ddos-protection';
import { getRateLimitMetrics, resetRateLimitMetrics } from '../middleware/rate-limit';

const router: IRouter = Router();

// Get rate limit metrics
router.get('/metrics/rate-limit', (req, res) => {
  const metrics = getRateLimitMetrics();

  res.json({
    success: true,
    data: metrics,
  });
});

// Get DDoS protection metrics
router.get('/metrics/ddos-protection', getMetricsHandler);

// Get combined metrics
router.get('/metrics/all', (req, res) => {
  const rateLimitMetrics = getRateLimitMetrics();
  const ddosMetrics = getProtectionMetrics();

  res.json({
    success: true,
    data: {
      rateLimit: rateLimitMetrics,
      ddosProtection: {
        blockedRequests: ddosMetrics.blockedRequests,
        suspiciousRequests: ddosMetrics.suspiciousRequests,
        blockedIPsCount: ddosMetrics.blockedIPs.size,
        blockedUserAgentsCount: ddosMetrics.blockedUserAgents.size,
      },
    },
  });
});

// Reset metrics (admin only)
router.post('/metrics/reset', (req, res) => {
  // In production, add proper authentication
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    });
    return;
  }

  resetRateLimitMetrics();
  resetProtectionMetrics();

  res.json({
    success: true,
    message: 'Metrics reset successfully',
  });
});

export default router;
