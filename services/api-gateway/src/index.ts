import { config } from '@nilelink/config';
import { authenticate, extractTenant } from '@nilelink/shared';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createProxyMiddleware } from 'http-proxy-middleware';

import {
  userAgentFilter,
  botDetection,
  suspiciousPatternDetection,
  ipReputationCheck,
} from './middleware/ddos-protection';
import {
  ipRateLimiter,
  userRateLimiter,
  paymentRateLimiter,
  searchRateLimiter,
  loginRateLimiter,
  registerRateLimiter,
  adaptiveRateLimiter,
  requestTracker,
  closeRateLimitRedis,
} from './middleware/rate-limit';
import monitoringRoutes from './routes/monitoring.routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request tracking for monitoring
app.use(requestTracker);

// DDoS Protection Layer
app.use(userAgentFilter);
app.use(botDetection);
app.use(suspiciousPatternDetection);
app.use(ipReputationCheck);

// Adaptive rate limiting (detects unusual patterns)
app.use(adaptiveRateLimiter);

// Per-IP rate limiting (global)
app.use('/api/', ipRateLimiter);

// Health check (no rate limiting)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Monitoring routes (protected, no rate limiting for admins)
app.use('/admin', monitoringRoutes);

// Service routing
const services = {
  identity: process.env.IDENTITY_SERVICE_URL || 'http://localhost:4003',
  order: process.env.ORDER_SERVICE_URL || 'http://localhost:4004',
  inventory: process.env.INVENTORY_SERVICE_URL || 'http://localhost:4005',
  payment: process.env.PAYMENT_SERVICE_URL || 'http://localhost:4006',
  delivery: process.env.DELIVERY_SERVICE_URL || 'http://localhost:4007',
  ai: process.env.AI_ENGINE_URL || 'http://localhost:4002',
  notifications: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4010',
};

// Public Auth Routes (stricter rate limiting)
app.use(
  '/api/v1/auth/login',
  loginRateLimiter,
  createProxyMiddleware({
    target: services.identity,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/auth/login': '/api/v1/auth/login' },
  })
);

app.use(
  '/api/v1/auth/register',
  registerRateLimiter,
  createProxyMiddleware({
    target: services.identity,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/auth/register': '/api/v1/auth/register' },
  })
);

// Other auth routes (normal rate limiting)
app.use(
  '/api/v1/auth',
  createProxyMiddleware({
    target: services.identity,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/auth': '/api/v1/auth' },
  })
);

// Public Notifications Routes
app.use(
  '/api/v1/notifications/unsubscribe',
  createProxyMiddleware({
    target: services.notifications,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/notifications/unsubscribe': '/api/v1/notifications/unsubscribe' },
  })
);

// Protected Routes (auth + tenant context required + per-user rate limiting)

// Orders
app.use(
  '/api/v1/orders',
  authenticate,
  extractTenant,
  userRateLimiter,
  createProxyMiddleware({
    target: services.order,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/orders': '/api/v1/orders' },
  })
);

// Inventory with search rate limiting
app.use(
  '/api/v1/inventory/search',
  authenticate,
  extractTenant,
  userRateLimiter,
  searchRateLimiter,
  createProxyMiddleware({
    target: services.inventory,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/inventory/search': '/api/v1/inventory/search' },
  })
);

app.use(
  '/api/v1/inventory',
  authenticate,
  extractTenant,
  userRateLimiter,
  createProxyMiddleware({
    target: services.inventory,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/inventory': '/api/v1/inventory' },
  })
);

// Payments (strictest rate limiting)
app.use(
  '/api/v1/payments',
  authenticate,
  extractTenant,
  userRateLimiter,
  paymentRateLimiter,
  createProxyMiddleware({
    target: services.payment,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/payments': '/api/v1/payments' },
  })
);

// Deliveries
app.use(
  '/api/v1/deliveries',
  authenticate,
  extractTenant,
  userRateLimiter,
  createProxyMiddleware({
    target: services.delivery,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/deliveries': '/api/v1/deliveries' },
  })
);

// Notifications
app.use(
  '/api/v1/notifications',
  authenticate,
  extractTenant,
  userRateLimiter,
  createProxyMiddleware({
    target: services.notifications,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/notifications': '/api/v1/notifications' },
  })
);

// AI Engine with search rate limiting
app.use(
  '/api/v1/ai',
  authenticate,
  extractTenant,
  userRateLimiter,
  searchRateLimiter,
  createProxyMiddleware({
    target: services.ai,
    changeOrigin: true,
    pathRewrite: { '^/api/v1/ai': '/api/v1/ai' },
  })
);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: config.env === 'production' ? 'Internal server error' : err.message,
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

const PORT = config.port || 4000;

const server = app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📊 Environment: ${config.env}`);
  console.log(`🔗 Routing to services:`, services);
  console.log(`🛡️ Rate limiting & DDoS protection enabled`);
  console.log(`📈 Redis-backed sliding window rate limiting active`);
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\n🛑 ${signal} received, shutting down gracefully...`);

  server.close(async () => {
    console.log('✅ HTTP server closed');

    try {
      await closeRateLimitRedis();
      console.log('✅ Rate limit Redis connection closed');
    } catch (error) {
      console.error('❌ Error closing rate limit Redis:', error);
    }

    process.exit(0);
  });

  // Force shutdown after 30 seconds
  setTimeout(() => {
    console.error('⚠️ Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
