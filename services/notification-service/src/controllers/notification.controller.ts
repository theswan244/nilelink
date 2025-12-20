import {
  AppError,
  type NotificationPreferences,
  type SendNotificationRequest,
  defaultNotificationPreferences,
} from '@nilelink/shared';
import type { Request, Response } from 'express';

import type { NotificationContextRequest } from '../middleware/notification.middleware';
import { NotificationService } from '../services/notification.service';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  async init(): Promise<void> {
    await this.notificationService.start();
  }

  async send(req: Request, res: Response): Promise<void> {
    try {
      const ctxReq = req as NotificationContextRequest;
      const tenantId =
        (req.body?.tenantId as string | undefined) ??
        ctxReq.notificationContext?.tenantId ??
        'default';

      const body = req.body as Partial<SendNotificationRequest>;

      if (!body.recipient || !body.type || !body.channels || body.channels.length === 0) {
        throw new AppError('VALIDATION_ERROR', 'recipient, type, and channels are required', 400);
      }

      const payload: SendNotificationRequest = {
        tenantId,
        recipient: body.recipient,
        type: body.type,
        category: body.category,
        priority: body.priority,
        channels: body.channels,
        locale: body.locale,
        template: body.template,
        content: body.content,
        idempotencyKey: body.idempotencyKey,
      };

      const result = await this.notificationService.send(payload);

      res.status(202).json({
        success: true,
        data: { id: result.id, channels: result.channels },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res
          .status(error.statusCode)
          .json({ success: false, error: { code: error.code, message: error.message } });
        return;
      }
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async history(req: Request, res: Response): Promise<void> {
    try {
      const ctxReq = req as NotificationContextRequest;
      const tenantId = ctxReq.notificationContext?.tenantId ?? 'default';
      const userId = (req.query.userId as string | undefined) ?? ctxReq.notificationContext?.userId;

      if (!userId) {
        throw new AppError('VALIDATION_ERROR', 'userId is required', 400);
      }

      const items = await this.notificationService.getHistory(tenantId, userId);

      res.json({ success: true, data: items });
    } catch (error) {
      if (error instanceof AppError) {
        res
          .status(error.statusCode)
          .json({ success: false, error: { code: error.code, message: error.message } });
        return;
      }
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async unread(req: Request, res: Response): Promise<void> {
    try {
      const ctxReq = req as NotificationContextRequest;
      const tenantId = ctxReq.notificationContext?.tenantId ?? 'default';
      const userId = (req.query.userId as string | undefined) ?? ctxReq.notificationContext?.userId;

      if (!userId) {
        throw new AppError('VALIDATION_ERROR', 'userId is required', 400);
      }

      const items = await this.notificationService.getUnread(tenantId, userId);

      res.json({ success: true, data: items });
    } catch (error) {
      if (error instanceof AppError) {
        res
          .status(error.statusCode)
          .json({ success: false, error: { code: error.code, message: error.message } });
        return;
      }
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async updatePreferences(req: Request, res: Response): Promise<void> {
    try {
      const ctxReq = req as NotificationContextRequest;
      const tenantId = ctxReq.notificationContext?.tenantId ?? 'default';
      const userId = ctxReq.notificationContext?.userId ?? (req.body?.userId as string | undefined);

      if (!userId) {
        throw new AppError('VALIDATION_ERROR', 'userId is required', 400);
      }

      const preferences = (req.body?.preferences ?? req.body) as Partial<NotificationPreferences>;
      const merged: NotificationPreferences = {
        ...defaultNotificationPreferences,
        ...preferences,
        channels: {
          ...defaultNotificationPreferences.channels,
          ...(preferences.channels ?? {}),
        },
      };

      await this.notificationService.updatePreferences(tenantId, userId, merged);

      res.json({ success: true, data: merged });
    } catch (error) {
      if (error instanceof AppError) {
        res
          .status(error.statusCode)
          .json({ success: false, error: { code: error.code, message: error.message } });
        return;
      }
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async markRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        throw new AppError('VALIDATION_ERROR', 'id is required', 400);
      }

      await this.notificationService.markRead(id);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof AppError) {
        res
          .status(error.statusCode)
          .json({ success: false, error: { code: error.code, message: error.message } });
        return;
      }
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async unsubscribe(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req.query.tenantId as string | undefined) ?? 'default';
      const userId = req.query.userId as string | undefined;

      if (!userId) {
        throw new AppError('VALIDATION_ERROR', 'userId is required', 400);
      }

      const prefs: NotificationPreferences = {
        ...defaultNotificationPreferences,
        marketingOptIn: false,
        channels: {
          ...defaultNotificationPreferences.channels,
          email: false,
        },
      };

      await this.notificationService.updatePreferences(tenantId, userId, prefs);

      res.status(200).send('You have been unsubscribed from marketing emails.');
    } catch (error) {
      res.status(500).send('Failed to unsubscribe');
    }
  }
}

export const notificationService = new NotificationService();
export const notificationController = new NotificationController(notificationService);
