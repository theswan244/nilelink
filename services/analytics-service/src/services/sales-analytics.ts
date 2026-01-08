import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsRequest,
  SalesMetrics,
  ProductSales,
  CategorySales,
  LocationSales,
  SalesTrend,
  HourlySales,
  DailySales,
  WeeklySales,
  MonthlySales,
} from '../types';

export class SalesAnalyticsService {
  constructor(private _database: any) {}

  async getMetrics(request: AnalyticsRequest): Promise<SalesMetrics> {
    this.validateRequest(request);
    const { startDate, endDate } = this.getDateRange(request);

    // Get basic metrics
    const totalMetrics = await this.getTotalMetrics(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const previousPeriodMetrics = await this.getPreviousPeriodMetrics(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );

    // Get detailed analytics
    const topProducts = await this.getTopProducts(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const salesByCategory = await this.getSalesByCategory(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const salesByLocation = await this.getSalesByLocation(request.tenantId, startDate, endDate);
    const salesTrends = await this.getSalesTrends(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const hourlySales = await this.getHourlySales(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const dailySales = await this.getDailySales(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const weeklySales = await this.getWeeklySales(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const monthlySales = await this.getMonthlySales(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );

    // Calculate growth rates
    const revenueGrowth =
      previousPeriodMetrics.totalRevenue > 0
        ? ((totalMetrics.totalRevenue - previousPeriodMetrics.totalRevenue) /
            previousPeriodMetrics.totalRevenue) *
          100
        : 0;

    const orderGrowth =
      previousPeriodMetrics.totalOrders > 0
        ? ((totalMetrics.totalOrders - previousPeriodMetrics.totalOrders) /
            previousPeriodMetrics.totalOrders) *
          100
        : 0;

    return {
      totalRevenue: totalMetrics.totalRevenue,
      totalOrders: totalMetrics.totalOrders,
      averageOrderValue: totalMetrics.averageOrderValue,
      totalItems: totalMetrics.totalItems,
      averageItemsPerOrder: totalMetrics.averageItemsPerOrder,
      revenueGrowth,
      orderGrowth,
      topProducts,
      salesByCategory,
      salesByLocation,
      salesTrends,
      hourlySales,
      dailySales,
      weeklySales,
      monthlySales,
    };
  }

  private async getTotalMetrics(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ) {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        COALESCE(SUM(total), 0) as total_revenue,
        COUNT(*) as total_orders,
        COALESCE(AVG(total), 0) as average_order_value,
        COALESCE(SUM(
          CASE 
            WHEN items ? 'quantity' THEN (items->>'quantity')::numeric
            ELSE 1 
          END
        ), 0) as total_items,
        COALESCE(AVG(
          CASE 
            WHEN items ? 'quantity' THEN (items->>'quantity')::numeric
            ELSE 1 
          END
        ), 0) as average_items_per_order
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    const row = result.rows[0];

    return {
      totalRevenue: parseFloat(row.total_revenue) || 0,
      totalOrders: parseInt(row.total_orders) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
      totalItems: parseFloat(row.total_items) || 0,
      averageItemsPerOrder: parseFloat(row.average_items_per_order) || 0,
    };
  }

  private async getPreviousPeriodMetrics(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ) {
    const periodLength = moment(endDate).diff(moment(startDate), 'days');
    const previousEndDate = moment(startDate).subtract(1, 'day').toDate();
    const previousStartDate = moment(startDate)
      .subtract(periodLength + 1, 'days')
      .toDate();

    return this.getTotalMetrics(tenantId, previousStartDate, previousEndDate, branchId);
  }

  private async getTopProducts(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<ProductSales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        po.items->>'productId' as product_id,
        po.items->>'name' as name,
        po.items->>'sku' as sku,
        SUM((po.items->>'quantity')::numeric * (po.items->>'price')::numeric) as total_revenue,
        SUM((po.items->>'quantity')::numeric) as total_quantity,
        AVG((po.items->>'price')::numeric) as average_price,
        p.category_id
      FROM pos_orders po
      LEFT JOIN products p ON p.id = (po.items->>'productId')::uuid
      WHERE po.tenant_id = $1 
        AND po.created_at >= $2 
        AND po.created_at <= $3 
        AND po.status IN ('completed', 'delivered')
        AND po.items ? 'productId'
    `;

    if (branchId) {
      query += ' AND po.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY po.items->>'productId', po.items->>'name', po.items->>'sku', p.category_id
      ORDER BY total_revenue DESC
      LIMIT 10
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      productId: row.product_id,
      name: row.name || 'Unknown Product',
      sku: row.sku || '',
      totalRevenue: parseFloat(row.total_revenue) || 0,
      totalQuantity: parseFloat(row.total_quantity) || 0,
      averagePrice: parseFloat(row.average_price) || 0,
      category: row.category_id || 'Uncategorized',
    }));
  }

  private async getSalesByCategory(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<CategorySales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        c.id as category_id,
        c.name,
        SUM((po.items->>'quantity')::numeric * (po.items->>'price')::numeric) as total_revenue,
        SUM((po.items->>'quantity')::numeric) as total_quantity,
        COUNT(DISTINCT po.id) as order_count,
        AVG((po.items->>'quantity')::numeric * (po.items->>'price')::numeric) as average_order_value
      FROM pos_orders po
      JOIN products p ON p.id = (po.items->>'productId')::uuid
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE po.tenant_id = $1 
        AND po.created_at >= $2 
        AND po.created_at <= $3 
        AND po.status IN ('completed', 'delivered')
        AND po.items ? 'productId'
    `;

    if (branchId) {
      query += ' AND po.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY c.id, c.name
      ORDER BY total_revenue DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      categoryId: row.category_id,
      name: row.name || 'Uncategorized',
      totalRevenue: parseFloat(row.total_revenue) || 0,
      totalQuantity: parseFloat(row.total_quantity) || 0,
      orderCount: parseInt(row.order_count) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
    }));
  }

  private async getSalesByLocation(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<LocationSales[]> {
    const query = `
      SELECT 
        b.id as location_id,
        b.name,
        b.id as branch_id,
        SUM(po.total) as total_revenue,
        COUNT(po.id) as total_orders,
        AVG(po.total) as average_order_value
      FROM pos_orders po
      JOIN branches b ON b.id = po.branch_id
      WHERE po.tenant_id = $1 
        AND po.created_at >= $2 
        AND po.created_at <= $3 
        AND po.status IN ('completed', 'delivered')
      GROUP BY b.id, b.name
      ORDER BY total_revenue DESC
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);

    return result.rows.map((row) => ({
      locationId: row.location_id,
      name: row.name,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      totalOrders: parseInt(row.total_orders) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
      branchId: row.branch_id,
    }));
  }

  private async getSalesTrends(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<SalesTrend[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE(created_at) as date,
        SUM(total) as revenue,
        COUNT(*) as orders,
        LAG(SUM(total)) OVER (ORDER BY DATE(created_at)) as previous_revenue
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE(created_at)
      ORDER BY date
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => {
      const revenue = parseFloat(row.revenue) || 0;
      const previousRevenue = parseFloat(row.previous_revenue) || 0;
      const growth =
        previousRevenue > 0 ? ((revenue - previousRevenue) / previousRevenue) * 100 : 0;

      return {
        date: row.date,
        revenue,
        orders: parseInt(row.orders) || 0,
        growth,
      };
    });
  }

  private async getHourlySales(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<HourlySales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        EXTRACT(hour FROM created_at) as hour,
        SUM(total) as revenue,
        COUNT(*) as orders,
        AVG(total) as average_order_value
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY EXTRACT(hour FROM created_at)
      ORDER BY hour
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      hour: parseInt(row.hour),
      revenue: parseFloat(row.revenue) || 0,
      orders: parseInt(row.orders) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
    }));
  }

  private async getDailySales(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<DailySales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE(created_at) as date,
        SUM(total) as revenue,
        COUNT(*) as orders,
        AVG(total) as average_order_value,
        LAG(SUM(total)) OVER (ORDER BY DATE(created_at)) as previous_revenue
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE(created_at)
      ORDER BY date
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => {
      const revenue = parseFloat(row.revenue) || 0;
      const previousRevenue = parseFloat(row.previous_revenue) || 0;
      const growth =
        previousRevenue > 0 ? ((revenue - previousRevenue) / previousRevenue) * 100 : 0;

      return {
        date: row.date,
        revenue,
        orders: parseInt(row.orders) || 0,
        averageOrderValue: parseFloat(row.average_order_value) || 0,
        growth,
      };
    });
  }

  private async getWeeklySales(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<WeeklySales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE_TRUNC('week', created_at) as week,
        SUM(total) as revenue,
        COUNT(*) as orders,
        AVG(total) as average_order_value,
        LAG(SUM(total)) OVER (ORDER BY DATE_TRUNC('week', created_at)) as previous_revenue
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE_TRUNC('week', created_at)
      ORDER BY week
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => {
      const revenue = parseFloat(row.revenue) || 0;
      const previousRevenue = parseFloat(row.previous_revenue) || 0;
      const growth =
        previousRevenue > 0 ? ((revenue - previousRevenue) / previousRevenue) * 100 : 0;

      return {
        week: moment(row.week).format('YYYY-[W]WW'),
        revenue,
        orders: parseInt(row.orders) || 0,
        averageOrderValue: parseFloat(row.average_order_value) || 0,
        growth,
      };
    });
  }

  private async getMonthlySales(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<MonthlySales[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        SUM(total) as revenue,
        COUNT(*) as orders,
        AVG(total) as average_order_value,
        LAG(SUM(total)) OVER (ORDER BY DATE_TRUNC('month', created_at)) as previous_revenue
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('completed', 'delivered')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => {
      const revenue = parseFloat(row.revenue) || 0;
      const previousRevenue = parseFloat(row.previous_revenue) || 0;
      const growth =
        previousRevenue > 0 ? ((revenue - previousRevenue) / previousRevenue) * 100 : 0;

      return {
        month: moment(row.month).format('YYYY-MM'),
        revenue,
        orders: parseInt(row.orders) || 0,
        averageOrderValue: parseFloat(row.average_order_value) || 0,
        growth,
      };
    });
  }

  private validateRequest(request: AnalyticsRequest): void {
    if (!request.tenantId) {
      throw new Error('Tenant ID is required');
    }
  }

  private getDateRange(request: AnalyticsRequest): { startDate: Date; endDate: Date } {
    const endDate = request.endDate || new Date();
    const startDate = request.startDate || moment(endDate).subtract(30, 'days').toDate();
    return { startDate, endDate };
  }
}
