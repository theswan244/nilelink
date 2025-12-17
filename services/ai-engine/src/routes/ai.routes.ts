import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { authenticate } from '@nilelink/shared';

const router = Router();
const aiController = new AIController();

// Some endpoints require auth, others might be public
router.post('/forecast/demand', authenticate, aiController.forecastDemand.bind(aiController));
router.post('/optimize/pricing', authenticate, aiController.optimizePricing.bind(aiController));
router.post('/detect/fraud', authenticate, aiController.detectFraud.bind(aiController));
router.post('/recommend', aiController.getRecommendations.bind(aiController));
router.post('/query', authenticate, aiController.conversationalQuery.bind(aiController));
router.post('/analyze/profit-drop', authenticate, aiController.analyzeProfitDrop.bind(aiController));

export default router as any;


