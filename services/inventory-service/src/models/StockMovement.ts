import type { StockMovement as StockMovementType } from '@nilelink/types';
import { getDatabase } from '@nilelink/db';

export class StockMovementModel {
  static async create(data: {
    tenantId: string;
    type: string;
    inventoryItemId: string;
    batchId?: string;
    quantity: number;
    unit: string;
    reason: string;
    referenceId?: string;
    userId: string;
    warehouseId: string;
    cost?: number;
    notes?: string;
  }): Promise<StockMovementType> {
    const db = getDatabase();
    const [movement] = await db`
      INSERT INTO stock_movements (
        tenant_id, type, inventory_item_id, batch_id, quantity, unit,
        reason, reference_id, user_id, warehouse_id, cost, notes
      )
      VALUES (
        ${data.tenantId}::uuid,
        ${data.type},
        ${data.inventoryItemId}::uuid,
        ${data.batchId ? data.batchId + '::uuid' : null},
        ${data.quantity},
        ${data.unit},
        ${data.reason},
        ${data.referenceId ? data.referenceId + '::uuid' : null},
        ${data.userId}::uuid,
        ${data.warehouseId}::uuid,
        ${data.cost || null},
        ${data.notes || null}
      )
      RETURNING *
    `;
    return this.mapToMovement(movement);
  }

  static async findByInventoryItem(inventoryItemId: string, limit = 100): Promise<StockMovementType[]> {
    const db = getDatabase();
    const movements = await db`
      SELECT * FROM stock_movements
      WHERE inventory_item_id = ${inventoryItemId}::uuid
      ORDER BY timestamp DESC
      LIMIT ${limit}
    `;
    return movements.map(this.mapToMovement);
  }

  private static mapToMovement(row: unknown): StockMovementType {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      type: (r.type as any) || 'adjustment',
      inventoryItemId: r.inventory_item_id as string,
      batchId: r.batch_id as string | undefined,
      quantity: Number(r.quantity),
      unit: r.unit as string,
      reason: r.reason as string,
      referenceId: r.reference_id as string | undefined,
      userId: r.user_id as string,
      warehouseId: r.warehouse_id as string,
      cost: r.cost ? Number(r.cost) : undefined,
      timestamp: new Date(r.timestamp as string),
      notes: r.notes as string | undefined,
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

