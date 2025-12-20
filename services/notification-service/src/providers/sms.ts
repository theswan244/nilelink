import type { ProviderSendResult } from '../types';

export interface SmsMessage {
  to: string;
  body: string;
}

export interface SmsProvider {
  name: string;
  send(message: SmsMessage): Promise<ProviderSendResult>;
}

export class MockSmsProvider implements SmsProvider {
  name = 'mock';

  async send(message: SmsMessage): Promise<ProviderSendResult> {
    console.log('📱 [mock] sms send', { to: message.to, body: message.body });
    return {
      provider: this.name,
      status: 'delivered',
      providerMessageId: `mock-sms-${Date.now()}`,
    };
  }
}

export class TwilioSmsProvider implements SmsProvider {
  name = 'twilio';

  constructor(
    private accountSid: string,
    private authToken: string,
    private from: string
  ) {}

  async send(message: SmsMessage): Promise<ProviderSendResult> {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;

    const form = new URLSearchParams();
    form.set('From', this.from);
    form.set('To', message.to);
    form.set('Body', message.body);

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64')}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        provider: this.name,
        status: 'failed',
        error: `Twilio error: ${res.status} ${text}`,
      };
    }

    const json = (await res.json().catch(() => null)) as any;
    return { provider: this.name, status: 'delivered', providerMessageId: json?.sid };
  }
}

export class UnsupportedSmsProvider implements SmsProvider {
  constructor(public name: string) {}

  async send(): Promise<ProviderSendResult> {
    return {
      provider: this.name,
      status: 'failed',
      error: `${this.name} provider not implemented in this build`,
    };
  }
}

export function createSmsProviderFromEnv(): SmsProvider {
  const provider = (process.env.SMS_PROVIDER ?? 'mock').toLowerCase();

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM;
    if (!sid || !token || !from) return new MockSmsProvider();
    return new TwilioSmsProvider(sid, token, from);
  }

  if (provider === 'sns' || provider === 'aws_sns') {
    return new UnsupportedSmsProvider('aws_sns');
  }

  return new MockSmsProvider();
}
