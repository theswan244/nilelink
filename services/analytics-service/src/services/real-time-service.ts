import { db } from '@nilelink/db';
import moment from 'moment';

import {
  RealTimeMetrics,
  TodaySales,
  ActiveOrders,
  CurrentInventory,
  DriverLocation,
  SystemStatus,
  TopMovingProduct,
} from '../types';

export class RealTimeService {
  constructor(private database: any) {}

  async getMetrics(tenantId: string): Promise<RealTimeMetrics> {
    const todayStart = moment().startOf('day').toDate();
    const now = new Date();

    const [todaySales, activeOrders, currentInventory, driverLocations, systemStatus] =
      await Promise.all([
        this.getTodaySales(tenantId, todayStart, now),
        this.getActiveOrders(tenantId),
        this.getCurrentInventory(tenantId),
        this.getDriverLocations(tenantId),
        this.getSystemStatus(tenantId),
      ]);

    return {
      timestamp: now,
      todaySales,
      activeOrders,
      currentInventory,
      driverLocations,
      systemStatus,
    };
  }

  private async getTodaySales(tenantId: string, todayStart: Date, now: Date): Promise<TodaySales> {
    const query = `
      SELECT 
        COALESCE(SUM(total), 0) as revenue,
        COUNT(*) as orders,
        COALESCE(AVG(total), 0) as average_order_value
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status NOT IN ('cancelled', 'refunded')
    `;

    const result = await this.database.query(query, [tenantId, todayStart, now]);
    const row = result.rows[0];

    // Mock goal (in real implementation, this would come from tenant settings)
    const goal = 5000;
    const revenue = parseFloat(row.revenue) || 0;
    const goalProgress = (revenue / goal) * 100;

    return {
      revenue,
      orders: parseInt(row.orders) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
      goal,
      goalProgress: Math.min(goalProgress, 100),
    };
  }

  private async getActiveOrders(tenantId: string): Promise<ActiveOrders> {
    // Get POS orders
    const posQuery = `
      SELECT 
        status,
        COUNT(*) as count,
        AVG(EXTRACT(epoch FROM (NOW() - created_at))/60) as avg_age_minutes
      FROM pos_orders 
      WHERE tenant_id = $1 
        AND status IN ('pending', 'preparing', 'ready', 'out_for_delivery')
      GROUP BY status
    `;

    const posResult = await this.database.query(posQuery, [tenantId]);
    const posOrders = posResult.rows;

    // Get customer orders
    const customerQuery = `
      SELECT 
        status,
        COUNT(*) as count,
        AVG(EXTRACT(epoch FROM (NOW() - created_at))/60) as avg_age_minutes
      FROM customer_orders 
      WHERE tenant_id = $1 
        AND status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery')
      GROUP BY status
    `;

    const customerResult = await this.database.query(customerQuery, [tenantId]);
    const customerOrders = customerResult.rows;

    // Combine and aggregate
    const byStatus: Record<string, number> = {};
    const byPriority: Record<string, number> = { high: 0, normal: 0, low: 0 };
    let totalAge = 0;
    let totalOrders = 0;

    [...posOrders, ...customerOrders].forEach((order) => {
      const count = parseInt(order.count) || 0;
      totalOrders += count;
      byStatus[order.status] = (byStatus[order.status] || 0) + count;
      totalAge += (parseFloat(order.avg_age_minutes) || 0) * count;

      // Mock priority assignment
      if (order.status === 'urgent' || order.status === 'vip') {
        byPriority.high += count;
      } else if (order.status === 'normal') {
        byPriority.normal += count;
      } else {
        byPriority.low += count;
      }
    });

    const averageAge = totalOrders > 0 ? totalAge / totalOrders : 0;

    return {
      total: totalOrders,
      byStatus,
      byPriority,
      averageAge,
    };
  }

  private async getCurrentInventory(tenantId: string): Promise<CurrentInventory> {
    const query = `
      SELECT 
        COUNT(DISTINCT ii.product_id) as total_products,
        SUM(ii.quantity * COALESCE(ib.cost, p.cost, 0)) as total_value,
        COUNT(CASE WHEN ii.available_quantity <= ii.reorder_point THEN 1 END) as low_stock_alerts,
        COUNT(CASE WHEN ii.available_quantity <= 0 THEN 1 END) as out_of_stock
      FROM inventory_items ii
      JOIN products p ON p.id = ii.product_id
      LEFT JOIN inventory_batches ib ON ib.inventory_item_id = ii.id AND ib.status = 'active'
      WHERE ii.tenant_id = $1 
        AND ii.status = 'active'
        AND p.status = 'active'
    `;

    const result = await this.database.query(query, [tenantId]);
    const row = result.rows[0];

    // Get top moving products (mock data for now)
    const topMovingProducts: TopMovingProduct[] = [
      {
        productId: 'mock-product-1',
        name: 'Premium Coffee Beans',
        quantity: 150,
        revenue: 750.0,
      },
      {
        productId: 'mock-product-2',
        name: 'Fresh Croissants',
        quantity: 85,
        revenue: 425.0,
      },
      {
        productId: 'mock-product-3',
        name: 'Organic Milk',
        quantity: 200,
        revenue: 600.0,
      },
    ];

    return {
      totalProducts: parseInt(row.total_products) || 0,
      lowStockAlerts: parseInt(row.low_stock_alerts) || 0,
      outOfStock: parseInt(row.out_of_stock) || 0,
      totalValue: parseFloat(row.total_value) || 0,
      topMovingProducts,
    };
  }

  private async getDriverLocations(tenantId: string): Promise<DriverLocation[]> {
    const query = `
      SELECT 
        d.user_id as driver_id,
        u.name,
        d.location,
        d.status,
        COUNT(do.id) as current_deliveries
      FROM drivers d
      JOIN users u ON u.id = d.user_id
      LEFT JOIN delivery_orders do ON do.driver_id = d.user_id 
        AND do.status IN ('assigned', 'out_for_delivery')
      WHERE d.tenant_id = $1 
        AND d.status != 'offline'
      GROUP BY d.user_id, u.name, d.location, d.status
      ORDER BY current_deliveries DESC, u.name
    `;

    const result = await this.database.query(query, [tenantId]);

    return result.rows.map((row) => ({
      driverId: row.driver_id,
      name: row.name,
      location: row.location || { lat: 0, lng: 0 },
      status: row.status || 'offline',
      currentDeliveries: parseInt(row.current_deliveries) || 0,
    }));
  }

  private async getSystemStatus(tenantId: string): Promise<SystemStatus> {
    // Mock system status - in real implementation, this would check actual service health
    const services = {
      'order-service': 'healthy' as const,
      'inventory-service': 'healthy' as const,
      'payment-service': 'degraded' as const,
      'delivery-service': 'healthy' as const,
      'notification-service': 'healthy' as const,
    };

    const uptime = 99.95; // Mock uptime percentage
    const lastIncident = moment().subtract(2, 'days').toDate();

    const performance = {
      responseTime: 120, // milliseconds
      errorRate: 0.02, // 0.02%
    };

    return {
      services,
      uptime,
      lastIncident,
      performance,
    };
  }

  // Real-time data streaming methods
  async subscribeToRealTimeData(
    tenantId: string,
    callback: (data: RealTimeMetrics) => void
  ): Promise<void> {
    // This would implement WebSocket or Server-Sent Events for real-time updates
    // For now, we'll use a simple polling mechanism

    const interval = setInterval(async () => {
      try {
        const metrics = await this.getMetrics(tenantId);
        callback(metrics);
      } catch (error) {
        console.error('Error fetching real-time metrics:', error);
      }
    }, 30000); // Update every 30 seconds

    // Store interval ID for cleanup
    (global as any).realTimeIntervals = (global as any).realTimeIntervals || {};
    (global as any).realTimeIntervals[tenantId] = interval;
  }

  async unsubscribeFromRealTimeData(tenantId: string): Promise<void> {
    const intervals = (global as any).realTimeIntervals || {};
    if (intervals[tenantId]) {
      clearInterval(intervals[tenantId]);
      delete intervals[tenantId];
    }
  }

  // Method to manually trigger updates
  async triggerRealTimeUpdate(tenantId: string): Promise<void> {
    // This would trigger immediate data collection and push to subscribers
    console.log(`Triggering real-time update for tenant: ${tenantId}`);
  }
}
