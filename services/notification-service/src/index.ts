import { config } from '@nilelink/config';
import type { NotificationChannel, SendNotificationRequest } from '@nilelink/shared';
import type { EventPayload } from '@nilelink/types';
import cors from 'cors';
import express from 'express';
import Redis from 'ioredis';

import { notificationController, notificationService } from './controllers/notification.controller';
import notificationRoutes from './routes/notification.routes';

const app = express();

app.use(
  cors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

// Public unsubscribe endpoint (e.g. linked from marketing emails)
app.get(
  '/api/v1/notifications/unsubscribe',
  notificationController.unsubscribe.bind(notificationController)
);

// Authenticated endpoints
app.use('/api/v1/notifications', notificationRoutes);

// Error handling
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: config.env === 'production' ? 'Internal server error' : err.message,
    },
  });
});

const PORT = process.env.PORT || 4010;

async function setupEventSubscription(): Promise<void> {
  const redis = new Redis(config.redis.url, {
    retryStrategy: (times) => Math.min(times * 50, 2000),
  });

  redis.on('connect', () => console.log('✅ Notification service connected to Redis (events)'));
  redis.on('error', (err) => console.error('❌ Notification service Redis error (events):', err));

  await redis.psubscribe('nilelink:events:*');

  const eventToChannels: Record<string, NotificationChannel[]> = {
    'order.created': ['email', 'sms', 'push'],
    'pos.order.created': ['email', 'sms', 'push'],
    'customer.order.created': ['email', 'sms', 'push'],

    'order.confirmed': ['email', 'sms'],

    'order.paid': ['email', 'push'],
    'pos.payment.processed': ['email', 'push'],

    'delivery.in_transit': ['sms', 'push'],
    'delivery.order.in_transit': ['sms', 'push'],

    'delivery.delivered': ['email', 'sms'],
    'delivery.order.delivered': ['email', 'sms'],

    'payment.failed': ['email', 'sms', 'in_app'],
    'pos.payment.failed': ['email', 'sms', 'in_app'],

    'inventory.low_stock': ['email', 'in_app'],
    'inventory.stock.low': ['email', 'in_app'],

    'user.welcome': ['email'],
    'user.created': ['email'],

    password_reset: ['email'],
  };

  const eventToTemplate: Record<string, { name: string; format: 'html' | 'text' } | undefined> = {
    'order.created': { name: 'order-confirmation', format: 'html' },
    'pos.order.created': { name: 'order-confirmation', format: 'html' },
    'customer.order.created': { name: 'order-confirmation', format: 'html' },

    'order.paid': { name: 'payment-receipt', format: 'html' },
    'pos.payment.processed': { name: 'payment-receipt', format: 'html' },

    'delivery.in_transit': { name: 'delivery-update', format: 'html' },
    'delivery.order.in_transit': { name: 'delivery-update', format: 'html' },
    'delivery.delivered': { name: 'delivery-update', format: 'html' },
    'delivery.order.delivered': { name: 'delivery-update', format: 'html' },
  };

  redis.on('pmessage', async (_pattern, _channel, message) => {
    try {
      const event = JSON.parse(message) as EventPayload<any>;
      const channels = eventToChannels[event.type];
      if (!channels || channels.length === 0) return;

      const template = eventToTemplate[event.type];

      const recipient = {
        userId: event.userId,
        email: event.data?.email,
        phone: event.data?.phone,
        pushTokens: event.data?.pushTokens,
      };

      const req: SendNotificationRequest = {
        tenantId: event.tenantId,
        recipient,
        type: event.type,
        category: event.type.includes('failed') ? 'security' : 'transactional',
        channels,
        locale: event.data?.locale,
        template: template
          ? {
              name: template.name,
              format: template.format,
              variables: event.data,
            }
          : undefined,
        content: {
          title: event.type,
          body: event.data?.message ?? 'You have a new notification.',
          data: event.data,
        },
      };

      await notificationService.send(req);
    } catch (error) {
      console.error('❌ Failed to process event message:', error);
    }
  });
}

app.listen(PORT, async () => {
  console.log(`🔔 Notification Service running on port ${PORT}`);
  console.log(`📊 Environment: ${config.env}`);

  await notificationController.init();
  await setupEventSubscription();
});
