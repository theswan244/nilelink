import type { Request, Response } from 'express';
import { DeliveryService } from '../services/delivery.service';
import { DeliveryOrderModel } from '../models/DeliveryOrder';
import { AppError } from '@nilelink/shared';

const deliveryService = new DeliveryService();

export class DeliveryController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { orderId, customerId, businessId, branchId, pickupAddress, deliveryAddress, priority, metadata } = req.body;

      if (!orderId || !customerId || !businessId || !branchId || !pickupAddress || !deliveryAddress) {
        throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
      }

      const order = await deliveryService.createDeliveryOrder({
        tenantId: user.tenantId,
        orderId,
        customerId,
        businessId,
        branchId,
        pickupAddress,
        deliveryAddress,
        priority,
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

  async assignDriver(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { driverId } = req.body;

      if (!driverId) {
        throw new AppError('VALIDATION_ERROR', 'Driver ID is required', 400);
      }

      const order = await deliveryService.assignDriver(id, driverId);

      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'DELIVERY_ERROR',
          message: error instanceof Error ? error.message : 'Failed to assign driver',
        },
      });
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status, route, proofOfDelivery } = req.body;

      if (!status) {
        throw new AppError('VALIDATION_ERROR', 'Status is required', 400);
      }

      const order = await deliveryService.updateStatus(id, status, {
        route,
        proofOfDelivery,
        actualTime: proofOfDelivery?.deliveredAt ? new Date(proofOfDelivery.deliveredAt) : undefined,
      });

      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'DELIVERY_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update status',
        },
      });
    }
  }

  async recordPOD(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const proof = req.body;

      if (!proof.deliveredAt || !proof.deliveredBy) {
        throw new AppError('VALIDATION_ERROR', 'deliveredAt and deliveredBy are required', 400);
      }

      const order = await deliveryService.recordProofOfDelivery(id, {
        ...proof,
        deliveredAt: new Date(proof.deliveredAt),
      });

      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'DELIVERY_ERROR',
          message: error instanceof Error ? error.message : 'Failed to record proof of delivery',
        },
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const order = await DeliveryOrderModel.findById(id);

      if (!order) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Delivery order not found',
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

  async getByTracking(req: Request, res: Response): Promise<void> {
    try {
      const { trackingNumber } = req.params;
      const order = await DeliveryOrderModel.findByTracking(trackingNumber);

      if (!order) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Delivery order not found',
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

  async getPending(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const orders = await deliveryService.getPendingOrders(user.tenantId);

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

  async getDriverOrders(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { status } = req.query;
      const orders = await deliveryService.getDriverOrders(user.userId, status as string);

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

  async optimizeRoute(req: Request, res: Response): Promise<void> {
    try {
      const { deliveryOrderIds } = req.body;

      if (!Array.isArray(deliveryOrderIds) || deliveryOrderIds.length === 0) {
        throw new AppError('VALIDATION_ERROR', 'deliveryOrderIds array is required', 400);
      }

      const route = await deliveryService.optimizeRoute(deliveryOrderIds);

      res.json({
        success: true,
        data: route,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'ROUTING_ERROR',
          message: error instanceof Error ? error.message : 'Failed to optimize route',
        },
      });
    }
  }
}

