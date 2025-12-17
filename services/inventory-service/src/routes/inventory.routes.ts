import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticate } from '@nilelink/shared';

const router = Router();
const inventoryController = new InventoryController();

router.use(authenticate);

router.post('/', inventoryController.createItem.bind(inventoryController));
router.get('/low-stock', inventoryController.getLowStock.bind(inventoryController));
router.get('/:id', inventoryController.getById.bind(inventoryController));
router.get('/:id/movements', inventoryController.getMovements.bind(inventoryController));
router.get('/:id/forecast', inventoryController.forecastDemand.bind(inventoryController));
router.post('/:id/deduct', inventoryController.deductStock.bind(inventoryController));
router.post('/:id/add', inventoryController.addStock.bind(inventoryController));
router.post('/:id/adjust', inventoryController.adjustStock.bind(inventoryController));

export default router as any;

