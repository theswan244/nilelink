import { Router } from 'express';
import { DeliveryController } from '../controllers/delivery.controller';
import { authenticate } from '@nilelink/shared';

const router = Router();
const deliveryController = new DeliveryController();

router.use(authenticate);

router.post('/', deliveryController.create.bind(deliveryController));
router.get('/pending', deliveryController.getPending.bind(deliveryController));
router.get('/driver/orders', deliveryController.getDriverOrders.bind(deliveryController));
router.get('/tracking/:trackingNumber', deliveryController.getByTracking.bind(deliveryController));
router.get('/:id', deliveryController.getById.bind(deliveryController));
router.post('/:id/assign', deliveryController.assignDriver.bind(deliveryController));
router.patch('/:id/status', deliveryController.updateStatus.bind(deliveryController));
router.post('/:id/pod', deliveryController.recordPOD.bind(deliveryController));
router.post('/optimize-route', deliveryController.optimizeRoute.bind(deliveryController));

export default router as any;

