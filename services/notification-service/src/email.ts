import { createEmailProviderFromEnv } from './providers/email';
import { loadTemplate, renderTemplate } from './services/template.service';
import type { NotificationJob, ProviderSendResult } from './types';

const emailProvider = createEmailProviderFromEnv();

function defaultSubject(type: string): string {
  switch (type) {
    case 'order.created':
    case 'pos.order.created':
    case 'customer.order.created':
      return 'Order confirmation';
    case 'order.paid':
    case 'pos.payment.processed':
      return 'Payment receipt';
    case 'delivery.in_transit':
    case 'delivery.order.in_transit':
      return 'Delivery update';
    case 'delivery.delivered':
    case 'delivery.order.delivered':
      return 'Delivery delivered';
    case 'payment.failed':
    case 'pos.payment.failed':
      return 'Payment failed';
    case 'password_reset':
      return 'Password reset';
    case 'user.welcome':
    case 'user.created':
      return 'Welcome to NileLink';
    default:
      return 'Notification';
  }
}

export async function sendEmail(job: NotificationJob): Promise<ProviderSendResult> {
  const to = job.recipient.email;
  if (!to) {
    return { provider: emailProvider.name, status: 'skipped', error: 'Missing recipient email' };
  }

  const variables = job.template?.variables ?? {};

  const htmlTemplate =
    job.template?.format === 'html'
      ? await loadTemplate(job.template.name, 'html', job.locale)
      : null;
  const textTemplate =
    job.template?.format === 'text'
      ? await loadTemplate(job.template.name, 'text', job.locale)
      : null;

  const html = htmlTemplate ? renderTemplate(htmlTemplate, variables) : job.content?.html;
  const text = textTemplate ? renderTemplate(textTemplate, variables) : job.content?.body;

  return emailProvider.send({
    to,
    subject: job.content?.title ?? defaultSubject(job.type),
    text,
    html,
  });
}
