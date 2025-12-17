import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticate } from '@nilelink/shared';

const router = Router();
const orderController = new OrderController();

router.use(authenticate);

router.post('/', orderController.create.bind(orderController));
router.get('/offline', orderController.getOfflineOrders.bind(orderController));
router.get('/:id', orderController.getById.bind(orderController));
router.patch('/:id/status', orderController.updateStatus.bind(orderController));
router.post('/:id/cancel', orderController.cancel.bind(orderController));

export default router as any;

