import { OrderModel } from '../models/Order';
import type { POSOrder, EventPayload } from '@nilelink/types';
import { generateId } from '@nilelink/shared';

export class OrderService {
  async createOrder(data: {
    tenantId: string;
    sessionId: string;
    branchId: string;
    deviceId?: string;
    orderType: string;
    tableId?: string;
    customerId?: string;
    items: unknown[];
    subtotal: number;
    tax: number;
    discount: number;
    serviceCharge?: number;
    total: number;
    payments: unknown[];
    metadata?: Record<string, unknown>;
  }): Promise<POSOrder> {
    const orderNumber = this.generateOrderNumber();
    
    const order = await OrderModel.create({
      ...data,
      orderNumber,
      status: 'pending',
      offlineFlag: false,
    });

    // Publish event (would integrate with Event Bus)
    await this.publishEvent('pos.order.created', {
      orderId: order.id,
      tenantId: order.tenantId,
      branchId: order.branchId,
      total: order.total,
    });

    return order;
  }

  async updateOrderStatus(orderId: string, status: string): Promise<POSOrder> {
    const order = await OrderModel.updateStatus(orderId, status);

    // Publish event
    await this.publishEvent('pos.order.updated', {
      orderId: order.id,
      status: order.status,
      tenantId: order.tenantId,
    });

    return order;
  }

  async cancelOrder(orderId: string, reason?: string): Promise<POSOrder> {
    const order = await OrderModel.updateStatus(orderId, 'cancelled');

    await this.publishEvent('pos.order.cancelled', {
      orderId: order.id,
      reason,
      tenantId: order.tenantId,
    });

    return order;
  }

  async completeOrder(orderId: string): Promise<POSOrder> {
    const order = await OrderModel.updateStatus(orderId, 'completed');

    await this.publishEvent('pos.order.completed', {
      orderId: order.id,
      tenantId: order.tenantId,
      total: order.total,
    });

    return order;
  }

  async syncOfflineOrder(orderId: string): Promise<void> {
    await OrderModel.markSynced(orderId);
  }

  async getOfflineOrders(tenantId: string): Promise<POSOrder[]> {
    return OrderModel.findOfflineOrders(tenantId);
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
  }

  private async publishEvent(type: string, data: unknown): Promise<void> {
    // In production, this would publish to Event Bus via Redis
    // For now, it's a placeholder
    console.log(`Event: ${type}`, data);
  }
}

