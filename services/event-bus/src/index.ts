import express from 'express';
import cors from 'cors';
import Redis from 'ioredis';
import { config } from '@nilelink/config';
import { getDatabase } from '@nilelink/db';
import type { EventPayload, EventType } from '@nilelink/types';
import eventHandlers from './handlers';

const app = express();

app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));
app.use(express.json());

class EventBus {
  private redis: Redis;
  private subscribers: Map<EventType, Array<(event: EventPayload) => Promise<void>>> = new Map();
  private retryQueue: Array<{ event: EventPayload; retries: number }> = [];

  constructor() {
    this.redis = new Redis(config.redis.url, {
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    this.redis.on('connect', () => {
      console.log('✅ Connected to Redis');
    });

    this.redis.on('error', (err) => {
      console.error('❌ Redis error:', err);
    });

    // Subscribe to all events
    this.redis.psubscribe('nilelink:events:*');
    this.redis.on('pmessage', (pattern, channel, message) => {
      this.handleEvent(channel, message);
    });

    // Process retry queue
    setInterval(() => this.processRetryQueue(), 5000);
  }

  async publish(event: EventPayload): Promise<void> {
    try {
      const channel = `nilelink:events:${event.type}`;
      await this.redis.publish(channel, JSON.stringify(event));
      
      // Persist to database
      await this.persistEvent(event);
      
      console.log(`📤 Published event: ${event.type}`);
    } catch (error) {
      console.error('Error publishing event:', error);
      // Add to retry queue
      this.retryQueue.push({ event, retries: 0 });
    }
  }

  subscribe(eventType: EventType, handler: (event: EventPayload) => Promise<void>): void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType)!.push(handler);
    console.log(`📥 Subscribed to: ${eventType}`);
  }

  private async handleEvent(channel: string, message: string): Promise<void> {
    try {
      const event: EventPayload = JSON.parse(message);
      const eventType = event.type;

      const handlers = this.subscribers.get(eventType);
      if (handlers) {
        await Promise.all(
          handlers.map((handler) =>
            handler(event).catch((error) => {
              console.error(`Error in handler for ${eventType}:`, error);
              // Retry logic
              this.retryQueue.push({ event, retries: 0 });
            })
          )
        );
      }
    } catch (error) {
      console.error('Error handling event:', error);
    }
  }

  private async persistEvent(event: EventPayload): Promise<void> {
    try {
      const db = getDatabase();
      await db`
        INSERT INTO event_logs (tenant_id, event_type, event_data, user_id)
        VALUES (
          ${event.tenantId}::uuid,
          ${event.type},
          ${JSON.stringify(event.data)}::jsonb,
          ${event.userId ? event.userId + '::uuid' : null}
        )
      `;
    } catch (error) {
      console.error('Error persisting event:', error);
    }
  }

  private async processRetryQueue(): Promise<void> {
    if (this.retryQueue.length === 0) return;

    const toRetry = this.retryQueue.filter((item) => item.retries < 3);
    this.retryQueue = this.retryQueue.filter((item) => item.retries >= 3);

    for (const item of toRetry) {
      try {
        await this.publish(item.event);
      } catch (error) {
        item.retries++;
        this.retryQueue.push(item);
      }
    }
  }

  async close(): Promise<void> {
    await this.redis.quit();
  }
}

// Initialize event bus
const eventBus = new EventBus();

// Register handlers
eventHandlers.forEach((handler) => {
  eventBus.subscribe(handler.eventType, handler.handler);
});

// HTTP endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'event-bus' });
});

app.post('/api/v1/events/publish', async (req, res) => {
  try {
    const event: EventPayload = req.body;
    await eventBus.publish(event);
    res.json({ success: true, message: 'Event published' });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'PUBLISH_ERROR',
        message: error instanceof Error ? error.message : 'Failed to publish event',
      },
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 Shutting down event bus...');
  await eventBus.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 Shutting down event bus...');
  await eventBus.close();
  process.exit(0);
});

const PORT = process.env.PORT || 4001;

app.listen(PORT, () => {
  console.log(`🚀 Event Bus running on port ${PORT}`);
  console.log(`📊 Environment: ${config.env}`);
});

