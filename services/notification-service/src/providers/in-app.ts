import { getDatabase } from '@nilelink/db';
import type { NotificationPreferences } from '@nilelink/shared';

import type { DeliveryStatus, NotificationJob } from '../types';

export interface NotificationRecord {
  id: string;
  tenantId: string;
  userId?: string;
  type: string;
  category: string;
  priority: string;
  channels: string[];
  title?: string;
  body: string;
  data?: Record<string, unknown>;
  status: DeliveryStatus | 'partial';
  createdAt: string;
  readAt?: string;
}

export class NotificationStore {
  private db = getDatabase();
  private schemaReady = false;

  private memory: {
    notifications: Map<string, NotificationRecord>;
    preferences: Map<string, NotificationPreferences>;
  } = {
    notifications: new Map(),
    preferences: new Map(),
  };

  private key(tenantId: string, userId: string): string {
    return `${tenantId}:${userId}`;
  }

  async ensureSchema(): Promise<void> {
    if (this.schemaReady) return;

    try {
      await this.db`
        CREATE TABLE IF NOT EXISTS notifications (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL,
          user_id TEXT,
          type TEXT NOT NULL,
          category TEXT NOT NULL,
          priority TEXT NOT NULL,
          channels TEXT[] NOT NULL,
          title TEXT,
          body TEXT NOT NULL,
          data JSONB DEFAULT '{}'::jsonb,
          status TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          read_at TIMESTAMPTZ
        );
      `;

      await this.db`
        CREATE INDEX IF NOT EXISTS idx_notifications_tenant_user_created
        ON notifications (tenant_id, user_id, created_at DESC);
      `;

      await this.db`
        CREATE TABLE IF NOT EXISTS notification_deliveries (
          id TEXT PRIMARY KEY,
          notification_id TEXT NOT NULL,
          channel TEXT NOT NULL,
          provider TEXT NOT NULL,
          status TEXT NOT NULL,
          attempts INT NOT NULL DEFAULT 0,
          provider_message_id TEXT,
          last_error TEXT,
          last_attempt_at TIMESTAMPTZ,
          delivered_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      await this.db`
        CREATE INDEX IF NOT EXISTS idx_notification_deliveries_notification_id
        ON notification_deliveries (notification_id);
      `;

      await this.db`
        CREATE TABLE IF NOT EXISTS notification_preferences (
          tenant_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          preferences JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (tenant_id, user_id)
        );
      `;

      this.schemaReady = true;
    } catch (error) {
      console.error(
        '⚠️ Failed to ensure notification schema; falling back to in-memory store.',
        error
      );
      this.schemaReady = false;
    }
  }

  async createFromJob(job: NotificationJob): Promise<void> {
    const record: NotificationRecord = {
      id: job.notificationId,
      tenantId: job.tenantId,
      userId: job.recipient.userId,
      type: job.type,
      category: job.category,
      priority: job.priority,
      channels: job.channels,
      title: job.content?.title,
      body: job.content?.body ?? '',
      data: job.content?.data,
      status: 'queued',
      createdAt: job.createdAt,
    };

    await this.ensureSchema();

    if (!this.schemaReady) {
      this.memory.notifications.set(job.notificationId, record);
      return;
    }

    await this.db`
      INSERT INTO notifications (id, tenant_id, user_id, type, category, priority, channels, title, body, data, status, created_at)
      VALUES (
        ${record.id},
        ${record.tenantId},
        ${record.userId ?? null},
        ${record.type},
        ${record.category},
        ${record.priority},
        ${record.channels},
        ${record.title ?? null},
        ${record.body},
        ${JSON.stringify(record.data ?? {})}::jsonb,
        ${record.status},
        ${record.createdAt}::timestamptz
      )
      ON CONFLICT (id) DO NOTHING;
    `;
  }

  async setStatus(notificationId: string, status: NotificationRecord['status']): Promise<void> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      const existing = this.memory.notifications.get(notificationId);
      if (existing) existing.status = status;
      return;
    }

    await this.db`
      UPDATE notifications
      SET status = ${status}
      WHERE id = ${notificationId};
    `;
  }

  async markRead(notificationId: string, readAt: Date = new Date()): Promise<void> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      const existing = this.memory.notifications.get(notificationId);
      if (existing) existing.readAt = readAt.toISOString();
      return;
    }

    await this.db`
      UPDATE notifications
      SET read_at = ${readAt.toISOString()}::timestamptz
      WHERE id = ${notificationId};
    `;
  }

  async upsertDelivery(params: {
    id: string;
    notificationId: string;
    channel: string;
    provider: string;
    status: DeliveryStatus;
    attempts: number;
    providerMessageId?: string;
    lastError?: string;
    deliveredAt?: Date;
  }): Promise<void> {
    await this.ensureSchema();

    if (!this.schemaReady) return;

    await this.db`
      INSERT INTO notification_deliveries (
        id,
        notification_id,
        channel,
        provider,
        status,
        attempts,
        provider_message_id,
        last_error,
        last_attempt_at,
        delivered_at,
        updated_at
      ) VALUES (
        ${params.id},
        ${params.notificationId},
        ${params.channel},
        ${params.provider},
        ${params.status},
        ${params.attempts},
        ${params.providerMessageId ?? null},
        ${params.lastError ?? null},
        ${new Date().toISOString()}::timestamptz,
        ${params.deliveredAt ? params.deliveredAt.toISOString() : null}::timestamptz,
        ${new Date().toISOString()}::timestamptz
      )
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        attempts = EXCLUDED.attempts,
        provider_message_id = EXCLUDED.provider_message_id,
        last_error = EXCLUDED.last_error,
        last_attempt_at = EXCLUDED.last_attempt_at,
        delivered_at = EXCLUDED.delivered_at,
        updated_at = EXCLUDED.updated_at;
    `;
  }

  async getHistory(tenantId: string, userId: string, limit = 50): Promise<NotificationRecord[]> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      return Array.from(this.memory.notifications.values())
        .filter((n) => n.tenantId === tenantId && n.userId === userId)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, limit);
    }

    const rows = await this.db<
      {
        id: string;
        tenant_id: string;
        user_id: string | null;
        type: string;
        category: string;
        priority: string;
        channels: string[];
        title: string | null;
        body: string;
        data: any;
        status: string;
        created_at: string;
        read_at: string | null;
      }[]
    >`
      SELECT id, tenant_id, user_id, type, category, priority, channels, title, body, data, status, created_at, read_at
      FROM notifications
      WHERE tenant_id = ${tenantId} AND user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT ${limit};
    `;

    return rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      userId: r.user_id ?? undefined,
      type: r.type,
      category: r.category,
      priority: r.priority,
      channels: r.channels,
      title: r.title ?? undefined,
      body: r.body,
      data: r.data ?? undefined,
      status: (r.status as any) ?? 'queued',
      createdAt: new Date(r.created_at).toISOString(),
      readAt: r.read_at ? new Date(r.read_at).toISOString() : undefined,
    }));
  }

  async getUnread(tenantId: string, userId: string, limit = 50): Promise<NotificationRecord[]> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      return Array.from(this.memory.notifications.values())
        .filter((n) => n.tenantId === tenantId && n.userId === userId && !n.readAt)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, limit);
    }

    const rows = await this.db<
      {
        id: string;
        tenant_id: string;
        user_id: string | null;
        type: string;
        category: string;
        priority: string;
        channels: string[];
        title: string | null;
        body: string;
        data: any;
        status: string;
        created_at: string;
        read_at: string | null;
      }[]
    >`
      SELECT id, tenant_id, user_id, type, category, priority, channels, title, body, data, status, created_at, read_at
      FROM notifications
      WHERE tenant_id = ${tenantId} AND user_id = ${userId} AND read_at IS NULL
      ORDER BY created_at DESC
      LIMIT ${limit};
    `;

    return rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      userId: r.user_id ?? undefined,
      type: r.type,
      category: r.category,
      priority: r.priority,
      channels: r.channels,
      title: r.title ?? undefined,
      body: r.body,
      data: r.data ?? undefined,
      status: (r.status as any) ?? 'queued',
      createdAt: new Date(r.created_at).toISOString(),
      readAt: r.read_at ? new Date(r.read_at).toISOString() : undefined,
    }));
  }

  async getPreferences(tenantId: string, userId: string): Promise<NotificationPreferences | null> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      return this.memory.preferences.get(this.key(tenantId, userId)) ?? null;
    }

    const rows = await this.db<{ preferences: any }[]>`
      SELECT preferences
      FROM notification_preferences
      WHERE tenant_id = ${tenantId} AND user_id = ${userId}
      LIMIT 1;
    `;

    if (rows.length === 0) return null;
    return rows[0].preferences as NotificationPreferences;
  }

  async upsertPreferences(
    tenantId: string,
    userId: string,
    preferences: NotificationPreferences
  ): Promise<void> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      this.memory.preferences.set(this.key(tenantId, userId), preferences);
      return;
    }

    await this.db`
      INSERT INTO notification_preferences (tenant_id, user_id, preferences)
      VALUES (${tenantId}, ${userId}, ${JSON.stringify(preferences)}::jsonb)
      ON CONFLICT (tenant_id, user_id)
      DO UPDATE SET preferences = EXCLUDED.preferences, updated_at = NOW();
    `;
  }

  async getDeliveryStatuses(
    notificationId: string
  ): Promise<Array<{ channel: string; status: string }>> {
    await this.ensureSchema();

    if (!this.schemaReady) {
      return [];
    }

    const rows = await this.db<{ channel: string; status: string }[]>`
      SELECT channel, status
      FROM notification_deliveries
      WHERE notification_id = ${notificationId};
    `;

    return rows;
  }
}
