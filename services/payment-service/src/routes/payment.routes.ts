import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { authenticate } from '@nilelink/shared';

const router = Router();
const paymentController = new PaymentController();

router.use(authenticate);

router.post('/process', paymentController.processPayment.bind(paymentController));
router.get('/wallet', paymentController.getWallet.bind(paymentController));
router.post('/wallet/add', paymentController.addToWallet.bind(paymentController));
router.get('/transaction/:id', paymentController.getTransaction.bind(paymentController));
router.get('/order/:orderId/transactions', paymentController.getOrderTransactions.bind(paymentController));
router.post('/refund/:id', paymentController.refund.bind(paymentController));

export default router as any;

