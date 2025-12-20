import type { ProviderSendResult } from '../types';

export interface EmailMessage {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface EmailProvider {
  name: string;
  send(message: EmailMessage): Promise<ProviderSendResult>;
}

export class MockEmailProvider implements EmailProvider {
  name = 'mock';

  async send(message: EmailMessage): Promise<ProviderSendResult> {
    console.log('📧 [mock] email send', { to: message.to, subject: message.subject });
    return {
      provider: this.name,
      status: 'delivered',
      providerMessageId: `mock-email-${Date.now()}`,
    };
  }
}

export class SendGridEmailProvider implements EmailProvider {
  name = 'sendgrid';

  constructor(
    private apiKey: string,
    private fromEmail: string,
    private fromName?: string
  ) {}

  async send(message: EmailMessage): Promise<ProviderSendResult> {
    const payload = {
      personalizations: [{ to: [{ email: message.to }] }],
      from: this.fromName
        ? { email: this.fromEmail, name: this.fromName }
        : { email: this.fromEmail },
      subject: message.subject,
      content: [
        ...(message.text ? [{ type: 'text/plain', value: message.text }] : []),
        ...(message.html ? [{ type: 'text/html', value: message.html }] : []),
      ],
    };

    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        provider: this.name,
        status: 'failed',
        error: `SendGrid error: ${res.status} ${text}`,
      };
    }

    return {
      provider: this.name,
      status: 'delivered',
      providerMessageId: res.headers.get('x-message-id') ?? undefined,
    };
  }
}

export class MailgunEmailProvider implements EmailProvider {
  name = 'mailgun';

  constructor(
    private apiKey: string,
    private domain: string,
    private fromEmail: string
  ) {}

  async send(message: EmailMessage): Promise<ProviderSendResult> {
    const url = `https://api.mailgun.net/v3/${this.domain}/messages`;

    const form = new URLSearchParams();
    form.set('from', this.fromEmail);
    form.set('to', message.to);
    form.set('subject', message.subject);
    if (message.text) form.set('text', message.text);
    if (message.html) form.set('html', message.html);

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        provider: this.name,
        status: 'failed',
        error: `Mailgun error: ${res.status} ${text}`,
      };
    }

    return { provider: this.name, status: 'delivered' };
  }
}

export function createEmailProviderFromEnv(): EmailProvider {
  const provider = (process.env.EMAIL_PROVIDER ?? 'mock').toLowerCase();

  const fromEmail = process.env.EMAIL_FROM ?? 'no-reply@nilelink.local';
  const fromName = process.env.EMAIL_FROM_NAME;

  if (provider === 'sendgrid') {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) return new MockEmailProvider();
    return new SendGridEmailProvider(apiKey, fromEmail, fromName);
  }

  if (provider === 'mailgun') {
    const apiKey = process.env.MAILGUN_API_KEY;
    const domain = process.env.MAILGUN_DOMAIN;
    if (!apiKey || !domain) return new MockEmailProvider();
    return new MailgunEmailProvider(apiKey, domain, fromEmail);
  }

  return new MockEmailProvider();
}
