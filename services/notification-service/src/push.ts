import { createPushProviderFromEnv } from './providers/push';
import type { NotificationJob, ProviderSendResult } from './types';

const pushProvider = createPushProviderFromEnv();

export async function sendPush(job: NotificationJob): Promise<ProviderSendResult> {
  const tokens = job.recipient.pushTokens ?? [];
  if (tokens.length === 0) {
    return { provider: pushProvider.name, status: 'skipped', error: 'Missing push tokens' };
  }

  const title = job.content?.title ?? 'Notification';
  const body = job.content?.body ?? '';

  return pushProvider.send({
    tokens,
    title,
    body,
    data: job.content?.data,
  });
}
