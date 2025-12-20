import type {
  NotificationChannel,
  NotificationCategory,
  NotificationPriority,
} from '@nilelink/shared';

export type DeliveryStatus = 'queued' | 'sending' | 'delivered' | 'failed' | 'skipped';

export interface NotificationJob {
  /** Unique identifier for this queued delivery attempt (per-channel). */
  id: string;

  /** Stable identifier for the notification across channels. */
  notificationId: string;

  tenantId: string;
  recipient: {
    userId?: string;
    email?: string;
    phone?: string;
    pushTokens?: string[];
  };
  type: string;
  category: NotificationCategory;
  priority: NotificationPriority;

  /** The channel this job is responsible for. */
  channel: NotificationChannel;

  /** All requested channels (stored on the notification record). */
  channels: NotificationChannel[];

  locale?: string;
  template?: {
    name: string;
    format: 'html' | 'text';
    variables?: Record<string, unknown>;
  };
  content?: {
    title?: string;
    body: string;
    html?: string;
    data?: Record<string, unknown>;
  };
  idempotencyKey?: string;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
}

export interface ProviderSendResult {
  provider: string;
  providerMessageId?: string;
  status: Exclude<DeliveryStatus, 'queued' | 'sending'>;
  error?: string;
}
