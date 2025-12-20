import type { ProviderSendResult } from '../types';

export interface PushMessage {
  tokens: string[];
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface PushProvider {
  name: string;
  send(message: PushMessage): Promise<ProviderSendResult>;
}

export class MockPushProvider implements PushProvider {
  name = 'mock';

  async send(message: PushMessage): Promise<ProviderSendResult> {
    console.log('🔔 [mock] push send', { tokens: message.tokens.length, title: message.title });
    return {
      provider: this.name,
      status: 'delivered',
      providerMessageId: `mock-push-${Date.now()}`,
    };
  }
}

export class FcmLegacyPushProvider implements PushProvider {
  name = 'fcm';

  constructor(private serverKey: string) {}

  async send(message: PushMessage): Promise<ProviderSendResult> {
    const res = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        authorization: `key=${this.serverKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        registration_ids: message.tokens,
        notification: {
          title: message.title,
          body: message.body,
        },
        data: message.data ?? {},
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { provider: this.name, status: 'failed', error: `FCM error: ${res.status} ${text}` };
    }

    return { provider: this.name, status: 'delivered' };
  }
}

export class UnsupportedPushProvider implements PushProvider {
  constructor(public name: string) {}

  async send(): Promise<ProviderSendResult> {
    return {
      provider: this.name,
      status: 'failed',
      error: `${this.name} provider not implemented in this build`,
    };
  }
}

export function createPushProviderFromEnv(): PushProvider {
  const provider = (process.env.PUSH_PROVIDER ?? 'mock').toLowerCase();

  if (provider === 'fcm') {
    const key = process.env.FCM_SERVER_KEY;
    if (!key) return new MockPushProvider();
    return new FcmLegacyPushProvider(key);
  }

  if (provider === 'apns') {
    return new UnsupportedPushProvider('apns');
  }

  return new MockPushProvider();
}
