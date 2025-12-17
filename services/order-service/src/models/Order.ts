import type { POSOrder } from '@nilelink/types';
import { getDatabase } from '@nilelink/db';

export class OrderModel {
  static async create(data: {
    tenantId: string;
    sessionId: string;
    branchId: string;
    deviceId?: string;
    orderNumber: string;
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
    status: string;
    offlineFlag?: boolean;
    metadata?: Record<string, unknown>;
  }): Promise<POSOrder> {
    const db = getDatabase();
    const [order] = await db`
      INSERT INTO pos_orders (
        tenant_id, session_id, branch_id, device_id, order_number, order_type,
        table_id, customer_id, items, subtotal, tax, discount, service_charge,
        total, payments, status, offline_flag, metadata
      )
      VALUES (
        ${data.tenantId}::uuid,
        ${data.sessionId}::uuid,
        ${data.branchId}::uuid,
        ${data.deviceId || null},
        ${data.orderNumber},
        ${data.orderType},
        ${data.tableId ? data.tableId + '::uuid' : null},
        ${data.customerId ? data.customerId + '::uuid' : null},
        ${JSON.stringify(data.items)}::jsonb,
        ${data.subtotal},
        ${data.tax},
        ${data.discount},
        ${data.serviceCharge || 0},
        ${data.total},
        ${JSON.stringify(data.payments)}::jsonb,
        ${data.status},
        ${data.offlineFlag || false},
        ${JSON.stringify(data.metadata || {})}::jsonb
      )
      RETURNING *
    `;
    return this.mapToOrder(order);
  }

  static async findById(id: string): Promise<POSOrder | null> {
    const db = getDatabase();
    const [order] = await db`
      SELECT * FROM pos_orders WHERE id = ${id}::uuid
    `;
    return order ? this.mapToOrder(order) : null;
  }

  static async findBySession(sessionId: string): Promise<POSOrder[]> {
    const db = getDatabase();
    const orders = await db`
      SELECT * FROM pos_orders
      WHERE session_id = ${sessionId}::uuid
      ORDER BY created_at DESC
    `;
    return orders.map(this.mapToOrder);
  }

  static async updateStatus(id: string, status: string): Promise<POSOrder> {
    const db = getDatabase();
    const [order] = await db`
      UPDATE pos_orders
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING *
    `;
    return this.mapToOrder(order);
  }

  static async markSynced(id: string): Promise<void> {
    const db = getDatabase();
    await db`
      UPDATE pos_orders
      SET offline_flag = false, synced_at = NOW()
      WHERE id = ${id}::uuid
    `;
  }

  static async findOfflineOrders(tenantId: string): Promise<POSOrder[]> {
    const db = getDatabase();
    const orders = await db`
      SELECT * FROM pos_orders
      WHERE tenant_id = ${tenantId}::uuid
        AND offline_flag = true
        AND synced_at IS NULL
      ORDER BY created_at ASC
    `;
    return orders.map(this.mapToOrder);
  }

  private static mapToOrder(row: unknown): POSOrder {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      sessionId: r.session_id as string,
      branchId: r.branch_id as string,
      deviceId: r.device_id as string,
      orderNumber: r.order_number as string,
      orderType: (r.order_type || 'dine_in') as any,
      tableId: r.table_id as string | undefined,
      customerId: r.customer_id as string | undefined,
      items: (r.items as any[]) || [],
      subtotal: Number(r.subtotal),
      tax: Number(r.tax),
      discount: Number(r.discount),
      serviceCharge: r.service_charge ? Number(r.service_charge) : undefined,
      total: Number(r.total),
      payments: (r.payments as any[]) || [],
      status: (r.status || 'pending') as any,
      receiptId: r.receipt_id as string | undefined,
      offlineFlag: Boolean(r.offline_flag),
      syncedAt: r.synced_at ? new Date(r.synced_at as string) : undefined,
      metadata: (r.metadata as Record<string, unknown>) || {},
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

