import type { DeliveryOrder } from '@nilelink/types';
import { getDatabase } from '@nilelink/db';

export class DeliveryOrderModel {
  static async create(data: {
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
    const db = getDatabase();
    const trackingNumber = this.generateTrackingNumber();
    
    const [order] = await db`
      INSERT INTO delivery_orders (
        tenant_id, order_id, customer_id, business_id, branch_id,
        pickup_address, delivery_address, status, priority, tracking_number, metadata
      )
      VALUES (
        ${data.tenantId}::uuid,
        ${data.orderId}::uuid,
        ${data.customerId}::uuid,
        ${data.businessId}::uuid,
        ${data.branchId}::uuid,
        ${JSON.stringify(data.pickupAddress)}::jsonb,
        ${JSON.stringify(data.deliveryAddress)}::jsonb,
        'pending',
        ${data.priority || 'normal'},
        ${trackingNumber},
        ${JSON.stringify(data.metadata || {})}::jsonb
      )
      RETURNING *
    `;
    return this.mapToOrder(order);
  }

  static async findById(id: string): Promise<DeliveryOrder | null> {
    const db = getDatabase();
    const [order] = await db`
      SELECT * FROM delivery_orders WHERE id = ${id}::uuid
    `;
    return order ? this.mapToOrder(order) : null;
  }

  static async findByTracking(trackingNumber: string): Promise<DeliveryOrder | null> {
    const db = getDatabase();
    const [order] = await db`
      SELECT * FROM delivery_orders WHERE tracking_number = ${trackingNumber}
    `;
    return order ? this.mapToOrder(order) : null;
  }

  static async assignDriver(id: string, driverId: string): Promise<DeliveryOrder> {
    const db = getDatabase();
    const [order] = await db`
      UPDATE delivery_orders
      SET driver_id = ${driverId}::uuid, status = 'assigned', updated_at = NOW()
      WHERE id = ${id}::uuid AND status = 'pending'
      RETURNING *
    `;
    if (!order) {
      throw new Error('Order not found or already assigned');
    }
    return this.mapToOrder(order);
  }

  static async updateStatus(id: string, status: string, data?: {
    route?: unknown;
    proofOfDelivery?: unknown;
    actualTime?: Date;
  }): Promise<DeliveryOrder> {
    const db = getDatabase();
    let query = db`
      UPDATE delivery_orders
      SET status = ${status}, updated_at = NOW()
    `;
    
    if (data?.route) {
      query = db`
        UPDATE delivery_orders
        SET status = ${status}, route = ${JSON.stringify(data.route)}::jsonb, updated_at = NOW()
      `;
    }
    
    if (data?.proofOfDelivery) {
      query = db`
        UPDATE delivery_orders
        SET status = ${status}, proof_of_delivery = ${JSON.stringify(data.proofOfDelivery)}::jsonb,
            actual_time = ${data.actualTime || new Date()}, updated_at = NOW()
      `;
    }
    
    query = db`
      ${query}
      WHERE id = ${id}::uuid
      RETURNING *
    `;
    
    const [order] = await query;
    return this.mapToOrder(order);
  }

  static async findPendingOrders(tenantId: string): Promise<DeliveryOrder[]> {
    const db = getDatabase();
    const orders = await db`
      SELECT * FROM delivery_orders
      WHERE tenant_id = ${tenantId}::uuid AND status = 'pending'
      ORDER BY priority DESC, created_at ASC
    `;
    return orders.map(this.mapToOrder);
  }

  static async findByDriver(driverId: string, status?: string): Promise<DeliveryOrder[]> {
    const db = getDatabase();
    let query = db`
      SELECT * FROM delivery_orders
      WHERE driver_id = ${driverId}::uuid
    `;
    
    if (status) {
      query = db`
        SELECT * FROM delivery_orders
        WHERE driver_id = ${driverId}::uuid AND status = ${status}
      `;
    }
    
    const orders = await query;
    return orders.map(this.mapToOrder);
  }

  private static generateTrackingNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `DLV-${timestamp}-${random}`;
  }

  private static mapToOrder(row: unknown): DeliveryOrder {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      orderId: r.order_id as string,
      customerId: r.customer_id as string,
      businessId: r.business_id as string,
      branchId: r.branch_id as string,
      driverId: r.driver_id as string | undefined,
      pickupAddress: (r.pickup_address as any) || {},
      deliveryAddress: (r.delivery_address as any) || {},
      status: (r.status || 'pending') as any,
      priority: (r.priority || 'normal') as any,
      estimatedTime: r.estimated_time ? new Date(r.estimated_time as string) : undefined,
      actualTime: r.actual_time ? new Date(r.actual_time as string) : undefined,
      trackingNumber: r.tracking_number as string,
      route: (r.route as any) || undefined,
      proofOfDelivery: (r.proof_of_delivery as any) || undefined,
      payment: (r.payment as any) || {},
      metadata: (r.metadata as Record<string, unknown>) || {},
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

