import { randomUUID } from 'crypto';

import { config } from '@nilelink/config';
import {
  canSendNotification,
  defaultNotificationPreferences,
  isQuietHours,
  type NotificationChannel,
  type NotificationCategory,
  type NotificationPriority,
  type NotificationPreferences,
  type SendNotificationRequest,
} from '@nilelink/shared';

import { sendEmail } from '../email';
import { NotificationStore } from '../providers/in-app';
import { sendPush } from '../push';
import { NotificationQueue } from '../queue/notification-queue';
import { sendSms } from '../sms';
import type { NotificationJob } from '../types';

function computeQuietHoursDelayMs(
  now: Date,
  quietHours: NotificationPreferences['quietHours']
): number {
  if (!quietHours) return 0;

  const [endH, endM] = quietHours.end.split(':').map(Number);
  if ([endH, endM].some((n) => Number.isNaN(n))) return 0;

  const end = new Date(now);
  end.setSeconds(0, 0);
  end.setHours(endH, endM, 0, 0);

  if (end <= now) {
    end.setDate(end.getDate() + 1);
  }

  return end.getTime() - now.getTime();
}

export class NotificationService {
  private queue: NotificationQueue;
  private store: NotificationStore;

  constructor() {
    this.queue = new NotificationQueue(config.redis.url);
    this.store = new NotificationStore();
  }

  async start(): Promise<void> {
    await this.store.ensureSchema();
    void this.queue.startWorker((job) => this.processJob(job));
  }

  async send(
    request: SendNotificationRequest
  ): Promise<{ id: string; channels: NotificationChannel[] }> {
    const notificationId = randomUUID();

    const category: NotificationCategory = request.category ?? 'transactional';
    const priority: NotificationPriority = request.priority ?? 'normal';

    const requestedChannels = request.channels;
    const recipient = request.recipient;

    const userId = recipient.userId;
    const tenantId = request.tenantId;

    const preferences = userId ? await this.store.getPreferences(tenantId, userId) : null;
    const prefs = preferences ?? defaultNotificationPreferences;

    const now = new Date();

    const channels = requestedChannels.filter((c) =>
      canSendNotification(preferences ?? undefined, c, category, now)
    );

    const createdAt = now.toISOString();

    // Create base notification record (idempotent per notificationId)
    const baseJob: NotificationJob = {
      id: randomUUID(),
      notificationId,
      tenantId,
      recipient,
      type: request.type,
      category,
      priority,
      channel: channels[0] ?? 'in_app',
      channels,
      locale: request.locale,
      template: request.template,
      content: request.content ?? {
        title: request.type,
        body: request.content?.body ?? '',
        html: request.content?.html,
        data: request.content?.data,
      },
      idempotencyKey: request.idempotencyKey,
      attempts: 0,
      maxAttempts: 5,
      createdAt,
    };

    await this.store.createFromJob(baseJob);

    const delayMs =
      isQuietHours(now, prefs.quietHours) && category !== 'security'
        ? computeQuietHoursDelayMs(now, prefs.quietHours)
        : 0;

    for (const channel of channels) {
      const job: NotificationJob = {
        ...baseJob,
        id: randomUUID(),
        channel,
      };

      // Seed delivery tracking as queued
      await this.store.upsertDelivery({
        id: job.id,
        notificationId,
        channel,
        provider: 'queue',
        status: 'queued',
        attempts: 0,
      });

      await this.queue.enqueue(job, delayMs);
    }

    // Always store an in-app notification if requested.
    return { id: notificationId, channels };
  }

  private async processJob(job: NotificationJob): Promise<void> {
    await this.store.createFromJob(job);

    const attempt = job.attempts + 1;

    // Mark delivery attempt as sending
    await this.store.upsertDelivery({
      id: job.id,
      notificationId: job.notificationId,
      channel: job.channel,
      provider: 'queue',
      status: 'sending',
      attempts: attempt,
    });

    let result;
    if (job.channel === 'email') {
      result = await sendEmail(job);
    } else if (job.channel === 'sms') {
      result = await sendSms(job);
    } else if (job.channel === 'push') {
      result = await sendPush(job);
    } else {
      // In-app is handled by the notification record itself
      result = { provider: 'in_app', status: 'delivered' as const };
    }

    await this.store.upsertDelivery({
      id: job.id,
      notificationId: job.notificationId,
      channel: job.channel,
      provider: result.provider,
      status: result.status,
      attempts: attempt,
      providerMessageId: result.providerMessageId,
      lastError: result.error,
      deliveredAt: result.status === 'delivered' ? new Date() : undefined,
    });

    await this.updateNotificationStatus(job.notificationId, job.channels);

    if (result.status === 'failed' && attempt < job.maxAttempts) {
      const retryDelay = Math.min(60000, 1000 * Math.pow(2, attempt));
      const retryJob: NotificationJob = { ...job, attempts: attempt };
      await this.queue.enqueue(retryJob, retryDelay);
    }
  }

  private async updateNotificationStatus(
    notificationId: string,
    channels: NotificationChannel[]
  ): Promise<void> {
    const deliveries = await this.store.getDeliveryStatuses(notificationId);

    const relevant = deliveries.filter((d) => channels.includes(d.channel as NotificationChannel));
    const byChannel = new Map<string, string>();
    for (const d of relevant) byChannel.set(d.channel, d.status);

    const statuses = channels.map((c) => byChannel.get(c) ?? 'queued');

    const hasFailed = statuses.some((s) => s === 'failed');
    const hasDelivered = statuses.some((s) => s === 'delivered');
    const allDone = statuses.every((s) => s === 'delivered' || s === 'failed' || s === 'skipped');

    if (!allDone) {
      await this.store.setStatus(notificationId, 'sending');
      return;
    }

    if (hasFailed && hasDelivered) {
      await this.store.setStatus(notificationId, 'partial');
      return;
    }

    if (hasFailed && !hasDelivered) {
      await this.store.setStatus(notificationId, 'failed');
      return;
    }

    await this.store.setStatus(notificationId, 'delivered');
  }

  async updatePreferences(
    tenantId: string,
    userId: string,
    prefs: NotificationPreferences
  ): Promise<void> {
    await this.store.upsertPreferences(tenantId, userId, prefs);
  }

  async getHistory(tenantId: string, userId: string): Promise<unknown> {
    return this.store.getHistory(tenantId, userId);
  }

  async getUnread(tenantId: string, userId: string): Promise<unknown> {
    return this.store.getUnread(tenantId, userId);
  }

  async markRead(notificationId: string): Promise<void> {
    await this.store.markRead(notificationId);
  }
}
