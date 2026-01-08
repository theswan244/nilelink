import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsRequest,
  CustomerMetrics,
  CustomerSegment,
  CohortData,
  ChurnData,
  PeriodData,
  RetentionData,
} from '../types';

export class CustomerAnalyticsService {
  constructor(private database: any) {}

  async getMetrics(request: AnalyticsRequest): Promise<CustomerMetrics> {
    this.validateRequest(request);
    const { startDate, endDate } = this.getDateRange(request);

    // Get basic metrics
    const totalCustomers = await this.getTotalCustomers(request.tenantId);
    const newCustomers = await this.getNewCustomers(request.tenantId, startDate, endDate);
    const returningCustomers = await this.getReturningCustomers(
      request.tenantId,
      startDate,
      endDate
    );
    const repeatCustomerRate = totalCustomers > 0 ? (returningCustomers / totalCustomers) * 100 : 0;
    const averageCustomerLifetime = await this.getAverageCustomerLifetime(request.tenantId);
    const customerLifetimeValue = await this.getCustomerLifetimeValue(request.tenantId);

    // Get detailed analytics
    const customerSegmentation = await this.getCustomerSegmentation(
      request.tenantId,
      startDate,
      endDate
    );
    const cohortAnalysis = await this.getCohortAnalysis(request.tenantId);
    const churnAnalysis = await this.getChurnAnalysis(request.tenantId, startDate, endDate);
    const newCustomersByPeriod = await this.getNewCustomersByPeriod(
      request.tenantId,
      startDate,
      endDate,
      request.groupBy || 'month'
    );
    const customerRetention = await this.getCustomerRetention(request.tenantId);

    return {
      totalCustomers,
      newCustomers,
      returningCustomers,
      repeatCustomerRate,
      averageCustomerLifetime,
      customerLifetimeValue,
      customerSegmentation,
      cohortAnalysis,
      churnAnalysis,
      newCustomersByPeriod,
      customerRetention,
    };
  }

  private async getTotalCustomers(tenantId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as total
      FROM customers 
      WHERE tenant_id = $1 
        AND status = 'active'
    `;

    const result = await this.database.query(query, [tenantId]);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getNewCustomers(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const query = `
      SELECT COUNT(*) as total
      FROM customers 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status = 'active'
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getReturningCustomers(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const query = `
      SELECT COUNT(DISTINCT customer_id) as total
      FROM (
        SELECT customer_id
        FROM pos_orders 
        WHERE tenant_id = $1 
          AND created_at >= $2 
          AND created_at <= $3 
          AND customer_id IS NOT NULL
        UNION
        SELECT user_id as customer_id
        FROM customer_orders 
        WHERE tenant_id = $1 
          AND created_at >= $2 
          AND created_at <= $3
      ) returning_customers
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getAverageCustomerLifetime(tenantId: string): Promise<number> {
    const query = `
      SELECT AVG(EXTRACT(days FROM (COALESCE(deleted_at, NOW()) - created_at))) as average_lifetime
      FROM customers 
      WHERE tenant_id = $1 
        AND status = 'active'
    `;

    const result = await this.database.query(query, [tenantId]);
    return parseFloat(result.rows[0].average_lifetime) || 0;
  }

  private async getCustomerLifetimeValue(tenantId: string): Promise<number> {
    const query = `
      SELECT AVG(customer_revenue) as average_clv
      FROM (
        SELECT 
          COALESCE(po.customer_id, co.customer_id) as customer_id,
          COALESCE(SUM(po.total), 0) + COALESCE(SUM(co.total), 0) as customer_revenue
        FROM customers c
        LEFT JOIN pos_orders po ON po.customer_id = c.user_id AND po.tenant_id = c.tenant_id
        LEFT JOIN customer_orders co ON co.customer_id = c.user_id AND co.tenant_id = c.tenant_id
        WHERE c.tenant_id = $1 
          AND c.status = 'active'
        GROUP BY COALESCE(po.customer_id, co.customer_id)
      ) customer_revenues
    `;

    const result = await this.database.query(query, [tenantId]);
    return parseFloat(result.rows[0].average_clv) || 0;
  }

  private async getCustomerSegmentation(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<CustomerSegment[]> {
    const query = `
      WITH customer_metrics AS (
        SELECT 
          c.id,
          c.user_id,
          COUNT(DISTINCT CASE WHEN po.created_at >= $2 AND po.created_at <= $3 THEN po.id END) as orders_count,
          COUNT(DISTINCT CASE WHEN co.created_at >= $2 AND co.created_at <= $3 THEN co.id END) as delivery_orders_count,
          COALESCE(SUM(CASE WHEN po.created_at >= $2 AND po.created_at <= $3 THEN po.total END), 0) +
          COALESCE(SUM(CASE WHEN co.created_at >= $2 AND co.created_at <= $3 THEN co.total END), 0) as total_revenue,
          AVG(COALESCE(po.total, co.total)) as average_order_value
        FROM customers c
        LEFT JOIN pos_orders po ON po.customer_id = c.user_id AND po.tenant_id = c.tenant_id
        LEFT JOIN customer_orders co ON co.customer_id = c.user_id AND co.tenant_id = c.tenant_id
        WHERE c.tenant_id = $1 
          AND c.status = 'active'
        GROUP BY c.id, c.user_id
      )
      SELECT 
        CASE 
          WHEN total_revenue >= 1000 THEN 'VIP'
          WHEN total_revenue >= 500 THEN 'Premium'
          WHEN total_revenue >= 100 THEN 'Regular'
          ELSE 'Basic'
        END as segment_name,
        COUNT(*) as total_customers,
        AVG(average_order_value) as average_order_value,
        AVG(orders_count + delivery_orders_count) as average_orders_per_customer,
        SUM(total_revenue) as total_revenue,
        CASE 
          WHEN AVG(orders_count + delivery_orders_count) >= 5 THEN 80
          WHEN AVG(orders_count + delivery_orders_count) >= 3 THEN 60
          WHEN AVG(orders_count + delivery_orders_count) >= 2 THEN 40
          ELSE 20
        END as retention_rate
      FROM customer_metrics
      GROUP BY 
        CASE 
          WHEN total_revenue >= 1000 THEN 'VIP'
          WHEN total_revenue >= 500 THEN 'Premium'
          WHEN total_revenue >= 100 THEN 'Regular'
          ELSE 'Basic'
        END
      ORDER BY total_revenue DESC
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);

    return result.rows.map((row, index) => ({
      segmentId: `segment_${index + 1}`,
      name: row.segment_name,
      totalCustomers: parseInt(row.total_customers) || 0,
      averageOrderValue: parseFloat(row.average_order_value) || 0,
      averageOrdersPerCustomer: parseFloat(row.average_orders_per_customer) || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      retentionRate: parseFloat(row.retention_rate) || 0,
    }));
  }

  private async getCohortAnalysis(tenantId: string): Promise<CohortData[]> {
    const query = `
      WITH cohorts AS (
        SELECT 
          DATE_TRUNC('month', c.created_at) as cohort_month,
          c.user_id,
          COUNT(DISTINCT CASE 
            WHEN po.created_at >= DATE_TRUNC('month', c.created_at) 
            AND po.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '1 month' 
            THEN po.id 
          END) as month_0_orders,
          COUNT(DISTINCT CASE 
            WHEN po.created_at >= DATE_TRUNC('month', c.created_at) + INTERVAL '1 month' 
            AND po.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '2 months' 
            THEN po.id 
          END) as month_1_orders
        FROM customers c
        LEFT JOIN pos_orders po ON po.customer_id = c.user_id AND po.tenant_id = c.tenant_id
        WHERE c.tenant_id = $1 
          AND c.status = 'active'
        GROUP BY DATE_TRUNC('month', c.created_at), c.user_id
      )
      SELECT 
        TO_CHAR(cohort_month, 'YYYY-MM') as cohort,
        0 as period,
        COUNT(*) as customers,
        COUNT(CASE WHEN month_0_orders > 0 THEN 1 END) as retained,
        CASE WHEN COUNT(*) > 0 THEN (COUNT(CASE WHEN month_0_orders > 0 THEN 1 END)::float / COUNT(*)::float) * 100 ELSE 0 END as retention_rate,
        SUM(month_0_orders) as revenue
      FROM cohorts
      GROUP BY cohort_month
      UNION ALL
      SELECT 
        TO_CHAR(cohort_month, 'YYYY-MM') as cohort,
        1 as period,
        COUNT(*) as customers,
        COUNT(CASE WHEN month_1_orders > 0 THEN 1 END) as retained,
        CASE WHEN COUNT(*) > 0 THEN (COUNT(CASE WHEN month_1_orders > 0 THEN 1 END)::float / COUNT(*)::float) * 100 ELSE 0 END as retention_rate,
        SUM(month_1_orders) as revenue
      FROM cohorts
      GROUP BY cohort_month
      ORDER BY cohort, period
    `;

    const result = await this.database.query(query, [tenantId]);

    return result.rows.map((row) => ({
      cohort: row.cohort,
      period: parseInt(row.period) || 0,
      customers: parseInt(row.customers) || 0,
      retained: parseInt(row.retained) || 0,
      retentionRate: parseFloat(row.retention_rate) || 0,
      revenue: parseFloat(row.revenue) || 0,
    }));
  }

  private async getChurnAnalysis(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<ChurnData[]> {
    const query = `
      WITH churn_periods AS (
        SELECT 
          DATE_TRUNC('month', generated_series) as period,
          COUNT(DISTINCT c.user_id) as total_customers,
          COUNT(DISTINCT CASE WHEN c.updated_at < generated_series - INTERVAL '30 days' THEN c.user_id END) as churned_customers
        FROM generate_series($2, $3, INTERVAL '1 month') as generated_series
        CROSS JOIN customers c
        WHERE c.tenant_id = $1 
          AND c.created_at <= generated_series
        GROUP BY generated_series
      )
      SELECT 
        TO_CHAR(period, 'YYYY-MM') as period,
        total_customers,
        churned_customers,
        CASE WHEN total_customers > 0 THEN (churned_customers::float / total_customers::float) * 100 ELSE 0 END as churn_rate,
        COALESCE(SUM(lost_revenue.total_lost_revenue), 0) as lost_revenue
      FROM churn_periods
      LEFT JOIN (
        SELECT 
          DATE_TRUNC('month', c.updated_at) as churn_period,
          SUM(revenue.customer_revenue) as total_lost_revenue
        FROM customers c
        JOIN (
          SELECT 
            customer_id,
            COALESCE(SUM(po.total), 0) + COALESCE(SUM(co.total), 0) as customer_revenue
          FROM customers c2
          LEFT JOIN pos_orders po ON po.customer_id = c2.user_id AND po.tenant_id = c2.tenant_id
          LEFT JOIN customer_orders co ON co.customer_id = c2.user_id AND co.tenant_id = c2.tenant_id
          WHERE c2.tenant_id = $1
          GROUP BY customer_id
        ) revenue ON revenue.customer_id = c.user_id
        WHERE c.tenant_id = $1 
          AND c.updated_at >= $2 
          AND c.updated_at <= $3
        GROUP BY DATE_TRUNC('month', c.updated_at)
      ) lost_revenue ON lost_revenue.churn_period = churn_periods.period
      ORDER BY period
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);

    return result.rows.map((row) => ({
      period: row.period,
      totalCustomers: parseInt(row.total_customers) || 0,
      churnedCustomers: parseInt(row.churned_customers) || 0,
      churnRate: parseFloat(row.churn_rate) || 0,
      lostRevenue: parseFloat(row.lost_revenue) || 0,
    }));
  }

  private async getNewCustomersByPeriod(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    groupBy: string
  ): Promise<PeriodData[]> {
    const groupByClause = this.getGroupByClause(groupBy);

    const query = `
      SELECT 
        ${groupByClause} as period,
        COUNT(*) as new_customers,
        SUM(COUNT(*)) OVER (ORDER BY ${groupByClause}) as total_customers,
        LAG(COUNT(*)) OVER (ORDER BY ${groupByClause}) as previous_count
      FROM customers 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status = 'active'
      GROUP BY ${groupByClause}
      ORDER BY period
    `;

    const result = await this.database.query(query, [tenantId, startDate, endDate]);

    return result.rows.map((row) => {
      const currentCount = parseInt(row.new_customers) || 0;
      const previousCount = parseInt(row.previous_count) || 0;
      const growth = previousCount > 0 ? ((currentCount - previousCount) / previousCount) * 100 : 0;

      return {
        period: this.formatPeriod(row.period, groupBy),
        newCustomers: currentCount,
        totalCustomers: parseInt(row.total_customers) || 0,
        growth,
      };
    });
  }

  private async getCustomerRetention(tenantId: string): Promise<RetentionData[]> {
    const query = `
      WITH retention_periods AS (
        SELECT 
          DATE_TRUNC('month', c.created_at) as cohort_month,
          COUNT(DISTINCT c.user_id) as cohort_size,
          COUNT(DISTINCT CASE WHEN po.created_at >= DATE_TRUNC('month', c.created_at) 
            AND po.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '1 month' 
            THEN c.user_id END) as month_0_retention,
          COUNT(DISTINCT CASE WHEN po.created_at >= DATE_TRUNC('month', c.created_at) + INTERVAL '1 month' 
            AND po.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '2 months' 
            THEN c.user_id END) as month_1_retention,
          COUNT(DISTINCT CASE WHEN po.created_at >= DATE_TRUNC('month', c.created_at) + INTERVAL '2 months' 
            AND po.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '3 months' 
            THEN c.user_id END) as month_2_retention
        FROM customers c
        LEFT JOIN pos_orders po ON po.customer_id = c.user_id AND po.tenant_id = c.tenant_id
        WHERE c.tenant_id = $1 
          AND c.status = 'active'
        GROUP BY DATE_TRUNC('month', c.created_at)
      )
      SELECT 
        TO_CHAR(cohort_month, 'YYYY-MM') as cohort,
        0 as period,
        CASE WHEN cohort_size > 0 THEN (month_0_retention::float / cohort_size::float) * 100 ELSE 0 END as retention_rate,
        cohort_size as customers
      FROM retention_periods
      UNION ALL
      SELECT 
        TO_CHAR(cohort_month, 'YYYY-MM') as cohort,
        1 as period,
        CASE WHEN cohort_size > 0 THEN (month_1_retention::float / cohort_size::float) * 100 ELSE 0 END as retention_rate,
        cohort_size as customers
      FROM retention_periods
      UNION ALL
      SELECT 
        TO_CHAR(cohort_month, 'YYYY-MM') as cohort,
        2 as period,
        CASE WHEN cohort_size > 0 THEN (month_2_retention::float / cohort_size::float) * 100 ELSE 0 END as retention_rate,
        cohort_size as customers
      FROM retention_periods
      ORDER BY cohort, period
    `;

    const result = await this.database.query(query, [tenantId]);

    return result.rows.map((row) => ({
      cohort: row.cohort,
      period: parseInt(row.period) || 0,
      retentionRate: parseFloat(row.retention_rate) || 0,
      customers: parseInt(row.customers) || 0,
    }));
  }

  private getGroupByClause(groupBy: string): string {
    switch (groupBy) {
      case 'hour':
        return "DATE_TRUNC('hour', created_at)";
      case 'day':
        return 'DATE(created_at)';
      case 'week':
        return "DATE_TRUNC('week', created_at)";
      case 'month':
        return "DATE_TRUNC('month', created_at)";
      case 'quarter':
        return "DATE_TRUNC('quarter', created_at)";
      case 'year':
        return "DATE_TRUNC('year', created_at)";
      default:
        return "DATE_TRUNC('month', created_at)";
    }
  }

  private formatPeriod(date: Date, groupBy: string): string {
    switch (groupBy) {
      case 'hour':
        return moment(date).format('YYYY-MM-DD HH:00');
      case 'day':
        return moment(date).format('YYYY-MM-DD');
      case 'week':
        return moment(date).format('YYYY-[W]WW');
      case 'month':
        return moment(date).format('YYYY-MM');
      case 'quarter':
        return moment(date).format('YYYY-[Q]Q');
      case 'year':
        return moment(date).format('YYYY');
      default:
        return moment(date).format('YYYY-MM');
    }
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
