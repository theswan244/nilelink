export type NotificationChannel = 'email' | 'sms' | 'push' | 'in_app';

export type NotificationCategory = 'transactional' | 'security' | 'marketing' | 'system';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface QuietHours {
  start: string; // HH:mm
  end: string; // HH:mm
  timezone?: string;
}

export interface NotificationPreferences {
  channels: Record<NotificationChannel, boolean>;
  frequency: 'immediate' | 'daily' | 'weekly';
  quietHours?: QuietHours;
  marketingOptIn: boolean;
  locales?: string[];
}

export const defaultNotificationPreferences: NotificationPreferences = {
  channels: {
    email: true,
    sms: true,
    push: true,
    in_app: true,
  },
  frequency: 'immediate',
  marketingOptIn: false,
};

export interface NotificationRecipient {
  userId?: string;
  email?: string;
  phone?: string;
  pushTokens?: string[];
}

export interface NotificationContent {
  title?: string;
  body: string;
  html?: string;
  data?: Record<string, unknown>;
}

export interface SendNotificationRequest {
  tenantId: string;
  recipient: NotificationRecipient;
  type: string;
  category?: NotificationCategory;
  priority?: NotificationPriority;
  channels: NotificationChannel[];
  locale?: string;
  template?: {
    name: string;
    format: 'html' | 'text';
    variables?: Record<string, unknown>;
  };
  content?: NotificationContent;
  idempotencyKey?: string;
}

export interface NotificationHistoryItem {
  id: string;
  tenantId: string;
  userId?: string;
  type: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  channels: NotificationChannel[];
  title?: string;
  body: string;
  data?: Record<string, unknown>;
  status: 'queued' | 'sending' | 'delivered' | 'failed' | 'partial';
  createdAt: string;
  readAt?: string;
}

export function isQuietHours(now: Date, quietHours?: QuietHours): boolean {
  if (!quietHours) return false;

  const [startH, startM] = quietHours.start.split(':').map(Number);
  const [endH, endM] = quietHours.end.split(':').map(Number);
  if ([startH, startM, endH, endM].some((n) => Number.isNaN(n))) return false;

  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const minutesStart = startH * 60 + startM;
  const minutesEnd = endH * 60 + endM;

  // Supports quiet hours spanning midnight.
  if (minutesStart <= minutesEnd) {
    return minutesNow >= minutesStart && minutesNow < minutesEnd;
  }

  return minutesNow >= minutesStart || minutesNow < minutesEnd;
}

export function isChannelEnabled(
  preferences: NotificationPreferences | undefined,
  channel: NotificationChannel
): boolean {
  const prefs = preferences ?? defaultNotificationPreferences;
  return prefs.channels[channel] !== false;
}

export function canSendNotification(
  preferences: NotificationPreferences | undefined,
  channel: NotificationChannel,
  category: NotificationCategory,
  now: Date = new Date()
): boolean {
  const prefs = preferences ?? defaultNotificationPreferences;
  if (!isChannelEnabled(prefs, channel)) return false;
  if (category === 'marketing' && !prefs.marketingOptIn) return false;
  if (prefs.frequency !== 'immediate' && category === 'marketing') return false;
  if (isQuietHours(now, prefs.quietHours) && category !== 'security') return false;
  return true;
}

export class NotificationClient {
  constructor(private baseUrl: string) {}

  async send(req: SendNotificationRequest, token?: string): Promise<{ id: string }> {
    const res = await fetch(`${this.baseUrl}/api/v1/notifications/send`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(req),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to send notification: ${res.status} ${text}`);
    }

    const json = (await res.json()) as { data?: { id: string } };
    return { id: json.data?.id ?? '' };
  }
}
