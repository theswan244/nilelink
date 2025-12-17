import type { InventoryItem as InventoryItemType } from '@nilelink/types';
import { getDatabase } from '@nilelink/db';

export class InventoryItemModel {
  static async create(data: {
    tenantId: string;
    productId: string;
    warehouseId: string;
    quantity: number;
    unit: string;
    reorderPoint?: number;
    reorderQuantity?: number;
  }): Promise<InventoryItemType> {
    const db = getDatabase();
    const [item] = await db`
      INSERT INTO inventory_items (
        tenant_id, product_id, warehouse_id, quantity, unit,
        reorder_point, reorder_quantity
      )
      VALUES (
        ${data.tenantId}::uuid,
        ${data.productId}::uuid,
        ${data.warehouseId}::uuid,
        ${data.quantity},
        ${data.unit},
        ${data.reorderPoint || 0},
        ${data.reorderQuantity || 0}
      )
      RETURNING *
    `;
    return this.mapToItem(item);
  }

  static async findById(id: string): Promise<InventoryItemType | null> {
    const db = getDatabase();
    const [item] = await db`
      SELECT * FROM inventory_items WHERE id = ${id}::uuid
    `;
    return item ? this.mapToItem(item) : null;
  }

  static async findByProduct(productId: string, warehouseId?: string): Promise<InventoryItemType[]> {
    const db = getDatabase();
    let query = db`
      SELECT * FROM inventory_items
      WHERE product_id = ${productId}::uuid
    `;
    
    if (warehouseId) {
      query = db`
        SELECT * FROM inventory_items
        WHERE product_id = ${productId}::uuid
          AND warehouse_id = ${warehouseId}::uuid
      `;
    }
    
    const items = await query;
    return items.map(this.mapToItem);
  }

  static async updateQuantity(id: string, quantity: number): Promise<InventoryItemType> {
    const db = getDatabase();
    const [item] = await db`
      UPDATE inventory_items
      SET quantity = ${quantity}, updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING *
    `;
    return this.mapToItem(item);
  }

  static async reserveQuantity(id: string, quantity: number): Promise<InventoryItemType> {
    const db = getDatabase();
    const [item] = await db`
      UPDATE inventory_items
      SET reserved_quantity = reserved_quantity + ${quantity}, updated_at = NOW()
      WHERE id = ${id}::uuid
        AND (quantity - reserved_quantity) >= ${quantity}
      RETURNING *
    `;
    if (!item) {
      throw new Error('Insufficient stock');
    }
    return this.mapToItem(item);
  }

  static async releaseReservation(id: string, quantity: number): Promise<void> {
    const db = getDatabase();
    await db`
      UPDATE inventory_items
      SET reserved_quantity = GREATEST(0, reserved_quantity - ${quantity}), updated_at = NOW()
      WHERE id = ${id}::uuid
    `;
  }

  static async deductStock(id: string, quantity: number): Promise<InventoryItemType> {
    const db = getDatabase();
    const [item] = await db`
      UPDATE inventory_items
      SET quantity = quantity - ${quantity},
          reserved_quantity = GREATEST(0, reserved_quantity - ${quantity}),
          updated_at = NOW()
      WHERE id = ${id}::uuid
        AND quantity >= ${quantity}
      RETURNING *
    `;
    if (!item) {
      throw new Error('Insufficient stock');
    }
    return this.mapToItem(item);
  }

  static async addStock(id: string, quantity: number): Promise<InventoryItemType> {
    const db = getDatabase();
    const [item] = await db`
      UPDATE inventory_items
      SET quantity = quantity + ${quantity}, updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING *
    `;
    return this.mapToItem(item);
  }

  static async findLowStock(tenantId: string): Promise<InventoryItemType[]> {
    const db = getDatabase();
    const items = await db`
      SELECT * FROM inventory_items
      WHERE tenant_id = ${tenantId}::uuid
        AND (quantity - reserved_quantity) <= reorder_point
        AND status = 'active'
      ORDER BY (quantity - reserved_quantity) ASC
    `;
    return items.map(this.mapToItem);
  }

  private static mapToItem(row: unknown): InventoryItemType {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      productId: r.product_id as string,
      warehouseId: r.warehouse_id as string,
      quantity: Number(r.quantity),
      reservedQuantity: Number(r.reserved_quantity),
      availableQuantity: Number(r.available_quantity),
      unit: r.unit as string,
      reorderPoint: Number(r.reorder_point),
      reorderQuantity: Number(r.reorder_quantity),
      lastCountedAt: r.last_counted_at ? new Date(r.last_counted_at as string) : undefined,
      status: (r.status as any) || 'active',
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

