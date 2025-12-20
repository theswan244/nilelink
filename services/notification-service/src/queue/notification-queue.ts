import Redis from 'ioredis';

import type { NotificationJob } from '../types';

export interface NotificationQueueOptions {
  queueKey?: string;
  delayedKey?: string;
}

export class NotificationQueue {
  private redis: Redis;
  private blockingRedis: Redis;
  private queueKey: string;
  private delayedKey: string;
  private running = false;

  constructor(redisUrl: string, options: NotificationQueueOptions = {}) {
    this.queueKey = options.queueKey ?? 'nilelink:notifications:queue';
    this.delayedKey = options.delayedKey ?? 'nilelink:notifications:delayed';

    this.redis = new Redis(redisUrl, {
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });

    this.blockingRedis = new Redis(redisUrl, {
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });

    this.redis.on('error', (err) => {
      console.error('❌ Notification queue Redis error:', err);
    });

    this.blockingRedis.on('error', (err) => {
      console.error('❌ Notification queue (blocking) Redis error:', err);
    });

    setInterval(() => {
      void this.processDelayed();
    }, 1000);
  }

  async enqueue(job: NotificationJob, delayMs = 0): Promise<void> {
    const payload = JSON.stringify(job);

    if (delayMs > 0) {
      const runAt = Date.now() + delayMs;
      await this.redis.zadd(this.delayedKey, runAt, payload);
      return;
    }

    await this.redis.lpush(this.queueKey, payload);
  }

  async startWorker(handler: (job: NotificationJob) => Promise<void>): Promise<void> {
    if (this.running) return;
    this.running = true;

    while (this.running) {
      try {
        const result = await this.blockingRedis.brpop(this.queueKey, 5);
        if (!result) continue;
        const [, raw] = result;
        const job = JSON.parse(raw) as NotificationJob;
        await handler(job);
      } catch (error) {
        console.error('❌ Notification worker error:', error);
      }
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    await Promise.all([this.redis.quit(), this.blockingRedis.quit()]);
  }

  private async processDelayed(): Promise<void> {
    try {
      const now = Date.now();
      const due = await this.redis.zrangebyscore(this.delayedKey, 0, now, 'LIMIT', 0, 100);
      if (due.length === 0) return;

      const pipeline = this.redis.pipeline();
      for (const payload of due) {
        pipeline.zrem(this.delayedKey, payload);
        pipeline.lpush(this.queueKey, payload);
      }
      await pipeline.exec();
    } catch (error) {
      console.error('❌ Error processing delayed notifications:', error);
    }
  }
}
