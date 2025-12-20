import { createSmsProviderFromEnv } from './providers/sms';
import { loadTemplate, renderTemplate } from './services/template.service';
import type { NotificationJob, ProviderSendResult } from './types';

const smsProvider = createSmsProviderFromEnv();

export async function sendSms(job: NotificationJob): Promise<ProviderSendResult> {
  const to = job.recipient.phone;
  if (!to) {
    return { provider: smsProvider.name, status: 'skipped', error: 'Missing recipient phone' };
  }

  let body = job.content?.body ?? '';

  if (job.template) {
    const template = await loadTemplate(job.template.name, 'text', job.locale);
    if (template) {
      body = renderTemplate(template, job.template.variables ?? {});
    }
  }

  if (!body) {
    body = 'You have a new notification.';
  }

  return smsProvider.send({ to, body });
}
