import type { Request, Response } from 'express';
import { InventoryService } from '../services/inventory.service';
import { InventoryItemModel } from '../models/InventoryItem';
import { AppError } from '@nilelink/shared';

const inventoryService = new InventoryService();

export class InventoryController {
  async createItem(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { productId, warehouseId, quantity, unit, reorderPoint, reorderQuantity } = req.body;

      if (!productId || !warehouseId || quantity === undefined || !unit) {
        throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
      }

      const item = await inventoryService.createInventoryItem({
        tenantId: user.tenantId,
        productId,
        warehouseId,
        quantity: Number(quantity),
        unit,
        reorderPoint: reorderPoint ? Number(reorderPoint) : undefined,
        reorderQuantity: reorderQuantity ? Number(reorderQuantity) : undefined,
      });

      res.status(201).json({
        success: true,
        data: item,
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

  async deductStock(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { id } = req.params;
      const { quantity, reason, referenceId, batchId } = req.body;

      if (!quantity || !reason) {
        throw new AppError('VALIDATION_ERROR', 'Quantity and reason are required', 400);
      }

      const item = await inventoryService.deductStock({
        inventoryItemId: id,
        quantity: Number(quantity),
        reason,
        userId: user.userId,
        referenceId,
        batchId,
      });

      res.json({
        success: true,
        data: item,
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
            code: 'INVENTORY_ERROR',
            message: error instanceof Error ? error.message : 'Failed to deduct stock',
          },
        });
      }
    }
  }

  async addStock(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { id } = req.params;
      const { quantity, reason, referenceId, batchId, cost } = req.body;

      if (!quantity || !reason) {
        throw new AppError('VALIDATION_ERROR', 'Quantity and reason are required', 400);
      }

      const item = await inventoryService.addStock({
        inventoryItemId: id,
        quantity: Number(quantity),
        reason,
        userId: user.userId,
        referenceId,
        batchId,
        cost: cost ? Number(cost) : undefined,
      });

      res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVENTORY_ERROR',
          message: error instanceof Error ? error.message : 'Failed to add stock',
        },
      });
    }
  }

  async adjustStock(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const { id } = req.params;
      const { newQuantity, reason } = req.body;

      if (newQuantity === undefined || !reason) {
        throw new AppError('VALIDATION_ERROR', 'New quantity and reason are required', 400);
      }

      const item = await inventoryService.adjustStock({
        inventoryItemId: id,
        newQuantity: Number(newQuantity),
        reason,
        userId: user.userId,
      });

      res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVENTORY_ERROR',
          message: error instanceof Error ? error.message : 'Failed to adjust stock',
        },
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const item = await InventoryItemModel.findById(id);

      if (!item) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Inventory item not found',
          },
        });
        return;
      }

      res.json({
        success: true,
        data: item,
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

  async getLowStock(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
      }

      const items = await inventoryService.getLowStockItems(user.tenantId);

      res.json({
        success: true,
        data: items,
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

  async getMovements(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const movements = await inventoryService.getStockMovements(id);

      res.json({
        success: true,
        data: movements,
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

  async forecastDemand(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { period = 30 } = req.query;

      // Placeholder for AI forecasting
      // In production, this would call AI Engine
      res.json({
        success: true,
        data: {
          inventoryItemId: id,
          period: Number(period),
          forecast: [],
          confidence: 0.8,
          message: 'AI forecasting endpoint - integrate with AI Engine',
        },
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

