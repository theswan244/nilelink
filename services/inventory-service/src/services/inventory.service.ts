import { InventoryItemModel } from '../models/InventoryItem';
import { StockMovementModel } from '../models/StockMovement';
import type { InventoryItem, StockMovement } from '@nilelink/types';

export class InventoryService {
  async createInventoryItem(data: {
    tenantId: string;
    productId: string;
    warehouseId: string;
    quantity: number;
    unit: string;
    reorderPoint?: number;
    reorderQuantity?: number;
  }): Promise<InventoryItem> {
    const item = await InventoryItemModel.create(data);

    // Publish event
    await this.publishEvent('inventory.stock.created', {
      inventoryItemId: item.id,
      productId: item.productId,
      warehouseId: item.warehouseId,
      quantity: item.quantity,
    });

    return item;
  }

  async deductStock(data: {
    inventoryItemId: string;
    quantity: number;
    reason: string;
    userId: string;
    referenceId?: string;
    batchId?: string;
  }): Promise<InventoryItem> {
    const item = await InventoryItemModel.findById(data.inventoryItemId);
    if (!item) {
      throw new Error('Inventory item not found');
    }

    const updated = await InventoryItemModel.deductStock(data.inventoryItemId, data.quantity);

    // Create stock movement
    await StockMovementModel.create({
      tenantId: item.tenantId,
      type: 'sale',
      inventoryItemId: data.inventoryItemId,
      batchId: data.batchId,
      quantity: data.quantity,
      unit: item.unit,
      reason: data.reason,
      referenceId: data.referenceId,
      userId: data.userId,
      warehouseId: item.warehouseId,
    });

    // Publish event
    await this.publishEvent('inventory.movement.created', {
      inventoryItemId: data.inventoryItemId,
      type: 'sale',
      quantity: data.quantity,
    });

    // Check if low stock
    if (updated.availableQuantity <= updated.reorderPoint) {
      await this.publishEvent('inventory.stock.low', {
        inventoryItemId: data.inventoryItemId,
        availableQuantity: updated.availableQuantity,
        reorderPoint: updated.reorderPoint,
      });
    }

    return updated;
  }

  async addStock(data: {
    inventoryItemId: string;
    quantity: number;
    reason: string;
    userId: string;
    referenceId?: string;
    batchId?: string;
    cost?: number;
  }): Promise<InventoryItem> {
    const item = await InventoryItemModel.findById(data.inventoryItemId);
    if (!item) {
      throw new Error('Inventory item not found');
    }

    const updated = await InventoryItemModel.addStock(data.inventoryItemId, data.quantity);

    // Create stock movement
    await StockMovementModel.create({
      tenantId: item.tenantId,
      type: 'purchase',
      inventoryItemId: data.inventoryItemId,
      batchId: data.batchId,
      quantity: data.quantity,
      unit: item.unit,
      reason: data.reason,
      referenceId: data.referenceId,
      userId: data.userId,
      warehouseId: item.warehouseId,
      cost: data.cost,
    });

    await this.publishEvent('inventory.movement.created', {
      inventoryItemId: data.inventoryItemId,
      type: 'purchase',
      quantity: data.quantity,
    });

    return updated;
  }

  async adjustStock(data: {
    inventoryItemId: string;
    newQuantity: number;
    reason: string;
    userId: string;
  }): Promise<InventoryItem> {
    const item = await InventoryItemModel.findById(data.inventoryItemId);
    if (!item) {
      throw new Error('Inventory item not found');
    }

    const difference = data.newQuantity - item.quantity;
    const updated = await InventoryItemModel.updateQuantity(data.inventoryItemId, data.newQuantity);

    // Create adjustment movement
    await StockMovementModel.create({
      tenantId: item.tenantId,
      type: 'adjustment',
      inventoryItemId: data.inventoryItemId,
      quantity: Math.abs(difference),
      unit: item.unit,
      reason: data.reason,
      userId: data.userId,
      warehouseId: item.warehouseId,
    });

    await this.publishEvent('inventory.adjustment.created', {
      inventoryItemId: data.inventoryItemId,
      oldQuantity: item.quantity,
      newQuantity: data.newQuantity,
    });

    return updated;
  }

  async getLowStockItems(tenantId: string): Promise<InventoryItem[]> {
    return InventoryItemModel.findLowStock(tenantId);
  }

  async getStockMovements(inventoryItemId: string): Promise<StockMovement[]> {
    return StockMovementModel.findByInventoryItem(inventoryItemId);
  }

  private async publishEvent(type: string, data: unknown): Promise<void> {
    console.log(`Event: ${type}`, data);
    // In production, publish to Event Bus
  }
}

