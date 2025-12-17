import type { Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { AppError } from '@nilelink/shared';

const orderService = new OrderService();

export class OrderController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const {
        sessionId,
        branchId,
        deviceId,
        orderType,
        tableId,
        customerId,
        items,
        subtotal,
        tax,
        discount,
        serviceCharge,
        total,
        payments,
        metadata,
      } = req.body;

      if (!sessionId || !branchId || !items || !total) {
        throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
      }

      const order = await orderService.createOrder({
        tenantId: user.tenantId,
        sessionId,
        branchId,
        deviceId,
        orderType: orderType || 'dine_in',
        tableId,
        customerId,
        items,
        subtotal: Number(subtotal),
        tax: Number(tax || 0),
        discount: Number(discount || 0),
        serviceCharge: serviceCharge ? Number(serviceCharge) : undefined,
        total: Number(total),
        payments: payments || [],
        metadata,
      });

      res.status(201).json({
        success: true,
        data: order,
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

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { OrderModel } = await import('../models/Order');
      const order = await OrderModel.findById(id);

      if (!order) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Order not found',
          },
        });
        return;
      }

      res.json({
        success: true,
        data: order,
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

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        throw new AppError('VALIDATION_ERROR', 'Status is required', 400);
      }

      const order = await orderService.updateOrderStatus(id, status);

      res.json({
        success: true,
        data: order,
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

  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const order = await orderService.cancelOrder(id, reason);

      res.json({
        success: true,
        data: order,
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

  async getOfflineOrders(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const orders = await orderService.getOfflineOrders(user.tenantId);

      res.json({
        success: true,
        data: orders,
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

