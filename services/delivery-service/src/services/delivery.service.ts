import { DeliveryOrderModel } from '../models/DeliveryOrder';
import type { DeliveryOrder } from '@nilelink/types';

export class DeliveryService {
  async createDeliveryOrder(data: {
    tenantId: string;
    orderId: string;
    customerId: string;
    businessId: string;
    branchId: string;
    pickupAddress: unknown;
    deliveryAddress: unknown;
    priority?: string;
    metadata?: Record<string, unknown>;
  }): Promise<DeliveryOrder> {
    const order = await DeliveryOrderModel.create(data);

    // Publish event
    await this.publishEvent('delivery.order.created', {
      deliveryOrderId: order.id,
      orderId: data.orderId,
      trackingNumber: order.trackingNumber,
    });

    return order;
  }

  async assignDriver(deliveryOrderId: string, driverId: string): Promise<DeliveryOrder> {
    const order = await DeliveryOrderModel.assignDriver(deliveryOrderId, driverId);

    await this.publishEvent('delivery.order.assigned', {
      deliveryOrderId: order.id,
      driverId,
    });

    return order;
  }

  async updateStatus(
    deliveryOrderId: string,
    status: string,
    data?: {
      route?: unknown;
      proofOfDelivery?: unknown;
      actualTime?: Date;
    }
  ): Promise<DeliveryOrder> {
    const order = await DeliveryOrderModel.updateStatus(deliveryOrderId, status, data);

    await this.publishEvent(`delivery.order.${status}`, {
      deliveryOrderId: order.id,
      status: order.status,
    });

    return order;
  }

  async recordProofOfDelivery(
    deliveryOrderId: string,
    proof: {
      deliveredAt: Date;
      deliveredBy: string;
      recipientName?: string;
      signature?: string;
      photos?: string[];
      notes?: string;
      gpsLocation?: { lat: number; lng: number; accuracy: number };
    }
  ): Promise<DeliveryOrder> {
    const order = await DeliveryOrderModel.updateStatus(deliveryOrderId, 'delivered', {
      proofOfDelivery: proof,
      actualTime: proof.deliveredAt,
    });

    await this.publishEvent('delivery.order.delivered', {
      deliveryOrderId: order.id,
      proofOfDelivery: proof,
    });

    return order;
  }

  async getPendingOrders(tenantId: string): Promise<DeliveryOrder[]> {
    return DeliveryOrderModel.findPendingOrders(tenantId);
  }

  async getDriverOrders(driverId: string, status?: string): Promise<DeliveryOrder[]> {
    return DeliveryOrderModel.findByDriver(driverId, status);
  }

  async optimizeRoute(deliveryOrderIds: string[]): Promise<unknown> {
    // Placeholder for route optimization
    // In production, this would call a routing service or AI Engine
    return {
      optimized: true,
      route: [],
      estimatedTime: new Date(),
    };
  }

  private async publishEvent(type: string, data: unknown): Promise<void> {
    console.log(`Event: ${type}`, data);
    // In production, publish to Event Bus
  }
}

