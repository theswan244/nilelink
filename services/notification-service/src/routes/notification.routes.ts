import { authenticate } from '@nilelink/shared';
import { Router } from 'express';

import { notificationController } from '../controllers/notification.controller';
import { attachNotificationContext } from '../middleware/notification.middleware';

const router = Router();

router.use(authenticate);
router.use(attachNotificationContext);

router.post('/send', notificationController.send.bind(notificationController));
router.get('/history', notificationController.history.bind(notificationController));
router.put('/preferences', notificationController.updatePreferences.bind(notificationController));
router.get('/unread', notificationController.unread.bind(notificationController));
router.post('/:id/read', notificationController.markRead.bind(notificationController));

// Unsubscribe should be accessible without auth (handled at app level too)

export default router as any;
