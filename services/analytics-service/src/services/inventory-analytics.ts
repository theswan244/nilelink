import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsRequest,
  InventoryMetrics,
  StockLevel,
  TurnoverRate,
  SlowMovingProduct,
  StockoutAlert,
  WasteData,
  ReorderSuggestion,
  ForecastAccuracy,
  InventoryValue,
} from '../types';

export class InventoryAnalyticsService {
  constructor(private database: any) {}

  async getMetrics(request: AnalyticsRequest): Promise<InventoryMetrics> {
    this.validateRequest(request);
    const { startDate, endDate } = this.getDateRange(request);

    // Get basic metrics
    const totalProducts = await this.getTotalProducts(request.tenantId);
    const totalValue = await this.getTotalInventoryValue(request.tenantId, request.branchId);

    // Get detailed analytics
    const stockLevels = await this.getStockLevels(request.tenantId, request.branchId);
    const turnoverRates = await this.getTurnoverRates(
      request.tenantId,
      request.branchId,
      startDate,
      endDate
    );
    const slowMovingProducts = await this.getSlowMovingProducts(
      request.tenantId,
      request.branchId,
      startDate,
      endDate
    );
    const stockoutAlerts = await this.getStockoutAlerts(request.tenantId, request.branchId);
    const wasteAndShrinkage = await this.getWasteAndShrinkage(
      request.tenantId,
      request.branchId,
      startDate,
      endDate
    );
    const reorderSuggestions = await this.getReorderSuggestions(request.tenantId, request.branchId);
    const forecastAccuracy = await this.getForecastAccuracy(
      request.tenantId,
      request.branchId,
      startDate,
      endDate
    );
    const inventoryValue = await this.getInventoryValue(request.tenantId, request.branchId);

    return {
      totalProducts,
      totalValue,
      stockLevels,
      turnoverRates,
      slowMovingProducts,
      stockoutAlerts,
      wasteAndShrinkage,
      reorderSuggestions,
      forecastAccuracy,
      inventoryValue,
    };
  }

  private async getTotalProducts(tenantId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as total
      FROM products 
      WHERE tenant_id = $1 
        AND status = 'active'
    `;

    const result = await this.database.query(query, [tenantId]);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getTotalInventoryValue(tenantId: string, branchId?: string): Promise<number> {
    const params = [tenantId];
    let query = `
      SELECT COALESCE(SUM(ii.quantity * COALESCE(ib.cost, p.cost, 0)), 0) as total_value
      FROM inventory_items ii
      JOIN products p ON p.id = ii.product_id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id
      WHERE ii.tenant_id = $1 
        AND ii.status = 'active'
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $2)';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseFloat(result.rows[0].total_value) || 0;
  }

  private async getStockLevels(tenantId: string, branchId?: string): Promise<StockLevel[]> {
    const params = [tenantId];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        p.sku,
        c.name as category,
        ii.quantity as current_stock,
        ii.reserved_quantity,
        ii.available_quantity,
        ii.reorder_point,
        ii.reorder_quantity,
        MAX(sm.timestamp) as last_movement,
        CASE 
          WHEN ii.available_quantity <= 0 THEN 'out_of_stock'
          WHEN ii.available_quantity <= ii.reorder_point THEN 'low_stock'
          WHEN ii.available_quantity > ii.reorder_point * 5 THEN 'overstocked'
          ELSE 'in_stock'
        END as status,
        CASE 
          WHEN ii.reserved_quantity > 0 THEN 
            ii.available_quantity / NULLIF((ii.quantity / 30.0), 0)
          ELSE NULL
        END as days_until_stockout
      FROM inventory_items ii
      JOIN products p ON p.id = ii.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN stock_movements sm ON sm.inventory_item_id = ii.id
      WHERE ii.tenant_id = $1 
        AND ii.status = 'active'
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $2)';
      params.push(branchId);
    }

    query += `
      GROUP BY p.id, p.name, p.sku, c.name, ii.quantity, ii.reserved_quantity, 
               ii.available_quantity, ii.reorder_point, ii.reorder_quantity
      ORDER BY p.name
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      sku: row.sku,
      category: row.category || 'Uncategorized',
      currentStock: parseFloat(row.current_stock) || 0,
      reservedStock: parseFloat(row.reserved_quantity) || 0,
      availableStock: parseFloat(row.available_quantity) || 0,
      reorderPoint: parseFloat(row.reorder_point) || 0,
      reorderQuantity: parseFloat(row.reorder_quantity) || 0,
      lastMovement: row.last_movement,
      daysUntilStockout: parseFloat(row.days_until_stockout) || 0,
      status: row.status,
    }));
  }

  private async getTurnoverRates(
    tenantId: string,
    branchId: string | undefined,
    startDate: Date,
    endDate: Date
  ): Promise<TurnoverRate[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        c.name as category,
        COALESCE(SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END), 0) as sold_quantity,
        AVG(ii.quantity) as average_inventory,
        COALESCE(AVG(ii.quantity), 0) as avg_inventory_value,
        CASE 
          WHEN AVG(ii.quantity) > 0 THEN SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END) / AVG(ii.quantity)
          ELSE 0
        END as turnover_rate,
        CASE 
          WHEN SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END) > 0 THEN 
            EXTRACT(days FROM ($3 - $2)) / NULLIF(SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END), 0)
          ELSE NULL
        END as days_in_inventory
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN inventory_items ii ON ii.product_id = p.id
      LEFT JOIN stock_movements sm ON sm.inventory_item_id = ii.id 
        AND sm.timestamp >= $2 AND sm.timestamp <= $3
      WHERE p.tenant_id = $1 
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY p.id, p.name, c.name
      HAVING SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END) > 0
      ORDER BY turnover_rate DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => {
      const turnoverRate = parseFloat(row.turnover_rate) || 0;
      const prevRate = parseFloat(row.turnover_rate) || 0; // Simplified for now

      return {
        productId: row.product_id,
        name: row.name,
        category: row.category || 'Uncategorized',
        turnoverRate,
        daysInInventory: parseFloat(row.days_in_inventory) || 0,
        value: parseFloat(row.avg_inventory_value) || 0,
        trend:
          turnoverRate > prevRate
            ? 'increasing'
            : turnoverRate < prevRate
              ? 'decreasing'
              : 'stable',
      };
    });
  }

  private async getSlowMovingProducts(
    tenantId: string,
    branchId: string | undefined,
    startDate: Date,
    endDate: Date
  ): Promise<SlowMovingProduct[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        p.sku,
        c.name as category,
        COALESCE(SUM(ii.quantity), 0) as current_stock,
        COALESCE(MAX(sm.timestamp), p.created_at) as last_sale,
        COALESCE(SUM(ii.quantity * COALESCE(ib.cost, p.cost, 0)), 0) as value,
        CASE 
          WHEN EXTRACT(days FROM NOW() - COALESCE(MAX(sm.timestamp), p.created_at)) > 90 THEN 'dead'
          ELSE 'slow'
        END as movement_type
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN inventory_items ii ON ii.product_id = p.id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id
      LEFT JOIN stock_movements sm ON sm.inventory_item_id = ii.id 
        AND sm.type = 'out' AND sm.timestamp >= $2 AND sm.timestamp <= $3
      WHERE p.tenant_id = $1 
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY p.id, p.name, p.sku, c.name
      HAVING COALESCE(MAX(sm.timestamp), p.created_at) < $2 - INTERVAL '30 days'
      ORDER BY last_sale ASC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      sku: row.sku,
      category: row.category || 'Uncategorized',
      currentStock: parseFloat(row.current_stock) || 0,
      daysSinceLastSale: moment().diff(moment(row.last_sale), 'days'),
      value: parseFloat(row.value) || 0,
      movement: row.movement_type,
    }));
  }

  private async getStockoutAlerts(tenantId: string, branchId?: string): Promise<StockoutAlert[]> {
    const params = [tenantId];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        p.sku,
        ii.quantity as current_stock,
        ii.reorder_point,
        MAX(po.created_at) as last_order_date,
        COALESCE(s.lead_time, 7) as supplier_lead_time,
        CASE 
          WHEN ii.quantity <= 0 THEN 'high'
          WHEN ii.quantity <= ii.reorder_point * 0.5 THEN 'high'
          WHEN ii.quantity <= ii.reorder_point THEN 'medium'
          ELSE 'low'
        END as priority
      FROM inventory_items ii
      JOIN products p ON p.id = ii.product_id
      LEFT JOIN suppliers s ON s.id = p.supplier_id
      LEFT JOIN pos_orders po ON po.items @> '[{"productId": "' || p.id || '"}]'::jsonb
        AND po.created_at >= NOW() - INTERVAL '30 days'
      WHERE ii.tenant_id = $1 
        AND ii.status = 'active'
        AND p.status = 'active'
        AND (ii.quantity <= ii.reorder_point OR ii.quantity = 0)
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $2)';
      params.push(branchId);
    }

    query += `
      GROUP BY p.id, p.name, p.sku, ii.quantity, ii.reorder_point, s.lead_time
      ORDER BY priority DESC, ii.quantity ASC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      sku: row.sku,
      currentStock: parseFloat(row.current_stock) || 0,
      reorderPoint: parseFloat(row.reorder_point) || 0,
      lastOrderDate: row.last_order_date,
      supplierLeadTime: parseInt(row.supplier_lead_time) || 7,
      priority: row.priority,
    }));
  }

  private async getWasteAndShrinkage(
    tenantId: string,
    branchId: string | undefined,
    startDate: Date,
    endDate: Date
  ): Promise<WasteData[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        c.name as category,
        SUM(CASE WHEN sm.type = 'waste' THEN ABS(sm.quantity) ELSE 0 END) as waste_quantity,
        SUM(CASE WHEN sm.type = 'waste' THEN ABS(sm.quantity) * COALESCE(sm.cost, ib.cost, p.cost, 0) ELSE 0 END) as waste_value,
        CASE 
          WHEN SUM(CASE WHEN sm.type = 'out' OR sm.type = 'waste' THEN ABS(sm.quantity) ELSE 0 END) > 0 
          THEN (SUM(CASE WHEN sm.type = 'waste' THEN ABS(sm.quantity) ELSE 0 END)::float / 
                SUM(CASE WHEN sm.type = 'out' OR sm.type = 'waste' THEN ABS(sm.quantity) ELSE 0 END)::float) * 100
          ELSE 0
        END as waste_rate,
        COALESCE(sm.reason, 'Unknown') as reason,
        TO_CHAR(DATE_TRUNC('month', sm.timestamp), 'YYYY-MM') as period
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN inventory_items ii ON ii.product_id = p.id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id
      LEFT JOIN stock_movements sm ON sm.inventory_item_id = ii.id 
        AND sm.timestamp >= $2 AND sm.timestamp <= $3
        AND sm.type IN ('waste', 'shrinkage', 'expired')
      WHERE p.tenant_id = $1 
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY p.id, p.name, c.name, sm.reason, DATE_TRUNC('month', sm.timestamp)
      HAVING SUM(CASE WHEN sm.type = 'waste' THEN ABS(sm.quantity) ELSE 0 END) > 0
      ORDER BY waste_value DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      category: row.category || 'Uncategorized',
      wasteQuantity: parseFloat(row.waste_quantity) || 0,
      wasteValue: parseFloat(row.waste_value) || 0,
      wasteRate: parseFloat(row.waste_rate) || 0,
      reason: row.reason || 'Unknown',
      period: row.period,
    }));
  }

  private async getReorderSuggestions(
    tenantId: string,
    branchId?: string
  ): Promise<ReorderSuggestion[]> {
    const params = [tenantId];
    let query = `
      SELECT 
        p.id as product_id,
        p.name,
        p.sku,
        ii.quantity as current_stock,
        CASE 
          WHEN ii.quantity <= 0 THEN ii.reorder_quantity * 2
          WHEN ii.quantity <= ii.reorder_point THEN ii.reorder_quantity
          ELSE 0
        END as suggested_quantity,
        CASE 
          WHEN ii.quantity <= 0 THEN ii.reorder_quantity * 2 * COALESCE(ib.cost, p.cost, 0)
          WHEN ii.quantity <= ii.reorder_point THEN ii.reorder_quantity * COALESCE(ib.cost, p.cost, 0)
          ELSE 0
        END as estimated_cost,
        CASE 
          WHEN ii.quantity <= 0 THEN 'immediate'
          WHEN ii.quantity <= ii.reorder_point * 0.5 THEN 'immediate'
          WHEN ii.quantity <= ii.reorder_point THEN 'soon'
          ELSE 'planned'
        END as urgency,
        'Based on current stock level and reorder point' as reason
      FROM inventory_items ii
      JOIN products p ON p.id = ii.product_id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id AND ib.status = 'active'
      WHERE ii.tenant_id = $1 
        AND ii.status = 'active'
        AND p.status = 'active'
        AND (ii.quantity <= ii.reorder_point OR ii.quantity = 0)
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $2)';
      params.push(branchId);
    }

    query += `
      ORDER BY urgency DESC, ii.quantity ASC
    `;

    const result = await this.database.query(query, params);

    return result.rows
      .map((row) => ({
        productId: row.product_id,
        name: row.name,
        sku: row.sku,
        currentStock: parseFloat(row.current_stock) || 0,
        suggestedQuantity: parseFloat(row.suggested_quantity) || 0,
        estimatedCost: parseFloat(row.estimated_cost) || 0,
        urgency: row.urgency,
        reason: row.reason,
      }))
      .filter((item) => item.suggestedQuantity > 0);
  }

  private async getForecastAccuracy(
    tenantId: string,
    branchId: string | undefined,
    startDate: Date,
    endDate: Date
  ): Promise<ForecastAccuracy[]> {
    // This would typically involve comparing predicted vs actual sales
    // For now, returning mock data as this would require more complex forecasting logic
    const query = `
      SELECT 
        p.id as product_id,
        p.name,
        85.5 as accuracy_rate,
        100 as predicted,
        87 as actual,
        13 as variance,
        'Monthly' as period
      FROM products p
      WHERE p.tenant_id = $1 
        AND p.status = 'active'
      LIMIT 10
    `;

    const result = await this.database.query(query, [tenantId]);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      accuracyRate: parseFloat(row.accuracy_rate) || 0,
      predicted: parseFloat(row.predicted) || 0,
      actual: parseFloat(row.actual) || 0,
      variance: parseFloat(row.variance) || 0,
      period: row.period,
    }));
  }

  private async getInventoryValue(tenantId: string, branchId?: string): Promise<InventoryValue[]> {
    const params = [tenantId];
    let query = `
      SELECT 
        c.name as category,
        COALESCE(SUM(ii.quantity * COALESCE(ib.cost, p.cost, 0)), 0) as total_value,
        SUM(ii.quantity) as total_quantity,
        COALESCE(AVG(ii.quantity * COALESCE(ib.cost, p.cost, 0)), 0) as average_value,
        COALESCE(AVG(
          CASE 
            WHEN SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END) > 0 
            THEN SUM(CASE WHEN sm.type = 'out' THEN ABS(sm.quantity) ELSE 0 END) / NULLIF(AVG(ii.quantity), 0)
            ELSE 0
          END
        ), 0) as turnover_rate
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN inventory_items ii ON ii.product_id = p.id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id
      LEFT JOIN stock_movements sm ON sm.inventory_item_id = ii.id 
        AND sm.timestamp >= NOW() - INTERVAL '30 days'
      WHERE p.tenant_id = $1 
        AND p.status = 'active'
    `;

    if (branchId) {
      query += ' AND ii.warehouse_id IN (SELECT id FROM warehouses WHERE branch_id = $2)';
      params.push(branchId);
    }

    query += `
      GROUP BY c.name
      HAVING SUM(ii.quantity * COALESCE(ib.cost, p.cost, 0)) > 0
      ORDER BY total_value DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      category: row.category || 'Uncategorized',
      totalValue: parseFloat(row.total_value) || 0,
      totalQuantity: parseFloat(row.total_quantity) || 0,
      averageValue: parseFloat(row.average_value) || 0,
      turnoverRate: parseFloat(row.turnover_rate) || 0,
    }));
  }

  private validateRequest(request: AnalyticsRequest): void {
    if (!request.tenantId) {
      throw new Error('Tenant ID is required');
    }
  }

  private getDateRange(request: AnalyticsRequest): { startDate: Date; endDate: Date } {
    const endDate = request.endDate || new Date();
    const startDate = request.startDate || moment(endDate).subtract(90, 'days').toDate();
    return { startDate, endDate };
  }
}
