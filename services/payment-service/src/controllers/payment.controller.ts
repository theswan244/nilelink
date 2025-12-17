import type { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { TransactionModel } from '../models/Transaction';
import { AppError } from '@nilelink/shared';

const paymentService = new PaymentService();

export class PaymentController {
  async processPayment(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { orderId, method, amount, currency, metadata } = req.body;

      if (!orderId || !method || amount === undefined) {
        throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
      }

      const transaction = await paymentService.processPayment({
        tenantId: user.tenantId,
        orderId,
        customerId: user.userId,
        method,
        amount: Number(amount),
        currency: currency || 'USD',
        metadata,
      });

      res.status(201).json({
        success: true,
        data: transaction,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      } else {
        res.status(400).json({
          success: false,
          error: {
            code: 'PAYMENT_ERROR',
            message: error instanceof Error ? error.message : 'Payment processing failed',
          },
        });
      }
    }
  }

  async refund(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const refund = await paymentService.refundPayment(id, reason);

      res.json({
        success: true,
        data: refund,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'REFUND_ERROR',
          message: error instanceof Error ? error.message : 'Refund failed',
        },
      });
    }
  }

  async getWallet(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const wallet = await paymentService.getWallet(user.userId);

      res.json({
        success: true,
        data: wallet,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async addToWallet(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { amount, reason } = req.body;

      if (amount === undefined || !reason) {
        throw new AppError('VALIDATION_ERROR', 'Amount and reason are required', 400);
      }

      const wallet = await paymentService.addToWallet(user.userId, Number(amount), reason);

      res.json({
        success: true,
        data: wallet,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'WALLET_ERROR',
          message: error instanceof Error ? error.message : 'Failed to add to wallet',
        },
      });
    }
  }

  async getTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const transaction = await TransactionModel.findById(id);

      if (!transaction) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Transaction not found',
          },
        });
        return;
      }

      res.json({
        success: true,
        data: transaction,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }

  async getOrderTransactions(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const transactions = await TransactionModel.findByOrder(orderId);

      res.json({
        success: true,
        data: transactions,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  }
}

