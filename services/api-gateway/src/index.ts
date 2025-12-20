import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '@nilelink/config';
import { authenticate } from '@nilelink/shared';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Service routing (using Docker network service names when available)
const services = {
  identity: process.env.IDENTITY_SERVICE_URL || 'http://identity-service:4001',
  order: process.env.ORDER_SERVICE_URL || 'http://order-service:4004',
  inventory: process.env.INVENTORY_SERVICE_URL || 'http://inventory-service:4005',
  payment: process.env.PAYMENT_SERVICE_URL || 'http://payment-service:4006',
  delivery: process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:4007',
  ai: process.env.AI_ENGINE_URL || 'http://ai-engine:4008',
};

// Public routes (no auth required)
app.use('/api/v1/auth', createProxyMiddleware({
  target: services.identity,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/auth': '/api/v1/auth' },
}));

// Protected routes (auth required)
app.use('/api/v1/orders', authenticate, createProxyMiddleware({
  target: services.order,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/orders': '/api/v1/orders' },
}));

app.use('/api/v1/inventory', authenticate, createProxyMiddleware({
  target: services.inventory,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/inventory': '/api/v1/inventory' },
}));

app.use('/api/v1/payments', authenticate, createProxyMiddleware({
  target: services.payment,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/payments': '/api/v1/payments' },
}));

app.use('/api/v1/deliveries', authenticate, createProxyMiddleware({
  target: services.delivery,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/deliveries': '/api/v1/deliveries' },
}));

app.use('/api/v1/ai', authenticate, createProxyMiddleware({
  target: services.ai,
  changeOrigin: true,
  pathRewrite: { '^/api/v1/ai': '/api/v1/ai' },
}));

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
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

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📊 Environment: ${config.env}`);
  console.log(`🔗 Routing to services:`, services);
});

