import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsRequest,
  DeliveryMetrics,
  DriverPerformance,
  RouteEfficiency,
  DeliveryTrend,
  SatisfactionData,
  DeliveryTimeData,
} from '../types';

export class DeliveryAnalyticsService {
  constructor(private database: any) {}

  async getMetrics(request: AnalyticsRequest): Promise<DeliveryMetrics> {
    this.validateRequest(request);
    const { startDate, endDate } = this.getDateRange(request);

    // Get basic metrics
    const totalDeliveries = await this.getTotalDeliveries(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const onTimeDeliveries = await this.getOnTimeDeliveries(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const onTimeDeliveryRate = totalDeliveries > 0 ? (onTimeDeliveries / totalDeliveries) * 100 : 0;
    const averageDeliveryTime = await this.getAverageDeliveryTime(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const totalDeliveryCost = await this.getTotalDeliveryCost(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const costPerDelivery = totalDeliveries > 0 ? totalDeliveryCost / totalDeliveries : 0;

    // Get detailed analytics
    const driverPerformance = await this.getDriverPerformance(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const routeEfficiency = await this.getRouteEfficiency(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const deliveryTrends = await this.getDeliveryTrends(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const customerSatisfaction = await this.getCustomerSatisfaction(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const deliveryByTime = await this.getDeliveryByTime(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );

    return {
      totalDeliveries,
      onTimeDeliveries,
      onTimeDeliveryRate,
      averageDeliveryTime,
      totalDeliveryCost,
      costPerDelivery,
      driverPerformance,
      routeEfficiency,
      deliveryTrends,
      customerSatisfaction,
      deliveryByTime,
    };
  }

  private async getTotalDeliveries(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT COUNT(*) as total
      FROM delivery_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('delivered', 'completed')
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getOnTimeDeliveries(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT COUNT(*) as total
      FROM delivery_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('delivered', 'completed')
        AND actual_time <= estimated_time
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getAverageDeliveryTime(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT AVG(EXTRACT(epoch FROM (actual_time - estimated_time))/60) as avg_delivery_time
      FROM delivery_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('delivered', 'completed')
        AND actual_time IS NOT NULL 
        AND estimated_time IS NOT NULL
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseFloat(result.rows[0].avg_delivery_time) || 0;
  }

  private async getTotalDeliveryCost(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT SUM((payment->>'cost')::numeric) as total_cost
      FROM delivery_orders 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status IN ('delivered', 'completed')
        AND payment ? 'cost'
    `;

    if (branchId) {
      query += ' AND branch_id = $4';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseFloat(result.rows[0].total_cost) || 0;
  }

  private async getDriverPerformance(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<DriverPerformance[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        d.user_id as driver_id,
        u.name,
        COUNT(do.id) as total_deliveries,
        COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END) as on_time_deliveries,
        CASE 
          WHEN COUNT(do.id) > 0 
          THEN (COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END)::float / COUNT(do.id)::float) * 100 
          ELSE 0 
        END as on_time_rate,
        AVG(EXTRACT(epoch FROM (do.actual_time - do.estimated_time))/60) as avg_delivery_time,
        SUM((do.payment->>'cost')::numeric) as total_cost,
        COALESCE(d.performance->>'rating', 4.0) as average_rating,
        CASE 
          WHEN (COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END)::float / COUNT(do.id)::float) >= 0.95 THEN 'excellent'
          WHEN (COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END)::float / COUNT(do.id)::float) >= 0.85 THEN 'good'
          WHEN (COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END)::float / COUNT(do.id)::float) >= 0.75 THEN 'average'
          ELSE 'needs_improvement'
        END as performance
      FROM drivers d
      JOIN users u ON u.id = d.user_id
      LEFT JOIN delivery_orders do ON do.driver_id = d.user_id 
        AND do.created_at >= $2 AND do.created_at <= $3
        AND do.status IN ('delivered', 'completed')
      WHERE d.tenant_id = $1 
        AND d.status != 'offline'
    `;

    if (branchId) {
      query += ' AND do.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY d.user_id, u.name, d.performance
      HAVING COUNT(do.id) > 0
      ORDER BY on_time_rate DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      driverId: row.driver_id,
      name: row.name,
      totalDeliveries: parseInt(row.total_deliveries) || 0,
      onTimeDeliveries: parseInt(row.on_time_deliveries) || 0,
      onTimeRate: parseFloat(row.on_time_rate) || 0,
      averageDeliveryTime: parseFloat(row.avg_delivery_time) || 0,
      totalCost: parseFloat(row.total_cost) || 0,
      averageRating: parseFloat(row.average_rating) || 4.0,
      performance: row.performance,
    }));
  }

  private async getRouteEfficiency(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<RouteEfficiency[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        do.route->>'route_id' as route_id,
        do.route->>'distance' as distance,
        AVG(EXTRACT(epoch FROM (do.actual_time - do.estimated_time))/60) as delivery_time,
        COUNT(do.id) as deliveries_count,
        SUM((do.payment->>'fuel_cost')::numeric) as fuel_cost,
        CASE 
          WHEN COUNT(do.id) > 0 AND SUM((do.route->>'distance')::numeric) > 0 
          THEN COUNT(do.id) / SUM((do.route->>'distance')::numeric)
          ELSE 0
        END as efficiency,
        u.name as driver
      FROM delivery_orders do
      JOIN drivers d ON d.user_id = do.driver_id
      JOIN users u ON u.id = d.user_id
      WHERE do.tenant_id = $1 
        AND do.created_at >= $2 
        AND do.created_at <= $3 
        AND do.status IN ('delivered', 'completed')
        AND do.route ? 'route_id'
    `;

    if (branchId) {
      query += ' AND do.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY do.route->>'route_id', do.route->>'distance', u.name
      HAVING COUNT(do.id) > 0
      ORDER BY efficiency DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      routeId: row.route_id,
      distance: parseFloat(row.distance) || 0,
      deliveryTime: parseFloat(row.delivery_time) || 0,
      deliveriesCount: parseInt(row.deliveries_count) || 0,
      fuelCost: parseFloat(row.fuel_cost) || 0,
      efficiency: parseFloat(row.efficiency) || 0,
      driver: row.driver,
    }));
  }

  private async getDeliveryTrends(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<DeliveryTrend[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE(do.created_at) as date,
        COUNT(do.id) as deliveries,
        COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END) as on_time_deliveries,
        AVG(EXTRACT(epoch FROM (do.actual_time - do.estimated_time))/60) as avg_time,
        COALESCE(AVG((do.metadata->>'satisfaction_rating')::numeric), 4.0) as satisfaction
      FROM delivery_orders do
      WHERE do.tenant_id = $1 
        AND do.created_at >= $2 
        AND do.created_at <= $3 
        AND do.status IN ('delivered', 'completed')
    `;

    if (branchId) {
      query += ' AND do.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE(do.created_at)
      ORDER BY date
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      date: row.date,
      deliveries: parseInt(row.deliveries) || 0,
      onTimeDeliveries: parseInt(row.on_time_deliveries) || 0,
      averageTime: parseFloat(row.avg_time) || 0,
      satisfaction: parseFloat(row.satisfaction) || 4.0,
    }));
  }

  private async getCustomerSatisfaction(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<SatisfactionData[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', do.created_at), 'YYYY-MM') as period,
        AVG((do.metadata->>'satisfaction_rating')::numeric) as average_rating,
        COUNT(do.id) as total_ratings,
        COUNT(CASE WHEN (do.metadata->>'satisfaction_rating')::numeric = 5 THEN 1 END) as rating_5,
        COUNT(CASE WHEN (do.metadata->>'satisfaction_rating')::numeric = 4 THEN 1 END) as rating_4,
        COUNT(CASE WHEN (do.metadata->>'satisfaction_rating')::numeric = 3 THEN 1 END) as rating_3,
        COUNT(CASE WHEN (do.metadata->>'satisfaction_rating')::numeric = 2 THEN 1 END) as rating_2,
        COUNT(CASE WHEN (do.metadata->>'satisfaction_rating')::numeric = 1 THEN 1 END) as rating_1
      FROM delivery_orders do
      WHERE do.tenant_id = $1 
        AND do.created_at >= $2 
        AND do.created_at <= $3 
        AND do.status IN ('delivered', 'completed')
        AND do.metadata ? 'satisfaction_rating'
    `;

    if (branchId) {
      query += ' AND do.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE_TRUNC('month', do.created_at)
      ORDER BY period
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      period: row.period,
      averageRating: parseFloat(row.average_rating) || 4.0,
      totalRatings: parseInt(row.total_ratings) || 0,
      ratingDistribution: {
        5: parseInt(row.rating_5) || 0,
        4: parseInt(row.rating_4) || 0,
        3: parseInt(row.rating_3) || 0,
        2: parseInt(row.rating_2) || 0,
        1: parseInt(row.rating_1) || 0,
      },
    }));
  }

  private async getDeliveryByTime(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<DeliveryTimeData[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        EXTRACT(hour FROM do.created_at) as hour,
        COUNT(do.id) as deliveries,
        AVG(EXTRACT(epoch FROM (do.actual_time - do.estimated_time))/60) as avg_time,
        CASE 
          WHEN COUNT(do.id) > 0 
          THEN (COUNT(CASE WHEN do.actual_time <= do.estimated_time THEN 1 END)::float / COUNT(do.id)::float) * 100
          ELSE 0
        END as on_time_rate
      FROM delivery_orders do
      WHERE do.tenant_id = $1 
        AND do.created_at >= $2 
        AND do.created_at <= $3 
        AND do.status IN ('delivered', 'completed')
        AND do.actual_time IS NOT NULL
    `;

    if (branchId) {
      query += ' AND do.branch_id = $4';
      params.push(branchId);
    }

    query += `
      GROUP BY EXTRACT(hour FROM do.created_at)
      ORDER BY hour
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      hour: parseInt(row.hour),
      deliveries: parseInt(row.deliveries) || 0,
      averageTime: parseFloat(row.avg_time) || 0,
      onTimeRate: parseFloat(row.on_time_rate) || 0,
    }));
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
