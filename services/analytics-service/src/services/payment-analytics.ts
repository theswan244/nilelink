import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsRequest,
  PaymentMetrics,
  RefundData,
  RefundReason,
  PaymentMethodData,
  TransactionTrend,
  FailedTransactionAnalysis,
} from '../types';

export class PaymentAnalyticsService {
  constructor(private database: any) {}

  async getMetrics(request: AnalyticsRequest): Promise<PaymentMetrics> {
    this.validateRequest(request);
    const { startDate, endDate } = this.getDateRange(request);

    // Get basic metrics
    const totalTransactions = await this.getTotalTransactions(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const successfulTransactions = await this.getSuccessfulTransactions(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const failedTransactions = totalTransactions - successfulTransactions;
    const successRate =
      totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 0;
    const totalRevenue = await this.getTotalRevenue(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const averageTransactionValue =
      successfulTransactions > 0 ? totalRevenue / successfulTransactions : 0;
    const processingTime = await this.getAverageProcessingTime(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );

    // Get detailed analytics
    const refunds = await this.getRefunds(request.tenantId, startDate, endDate, request.branchId);
    const paymentMethods = await this.getPaymentMethods(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const transactionTrends = await this.getTransactionTrends(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );
    const failedTransactionAnalysis = await this.getFailedTransactionAnalysis(
      request.tenantId,
      startDate,
      endDate,
      request.branchId
    );

    return {
      totalTransactions,
      successfulTransactions,
      failedTransactions,
      successRate,
      totalRevenue,
      averageTransactionValue,
      processingTime,
      refunds,
      paymentMethods,
      transactionTrends,
      failedTransactionAnalysis,
    };
  }

  private async getTotalTransactions(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT COUNT(*) as total
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getSuccessfulTransactions(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT COUNT(*) as total
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status = 'completed'
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseInt(result.rows[0].total) || 0;
  }

  private async getTotalRevenue(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT COALESCE(SUM(amount), 0) as total_revenue
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status = 'completed'
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseFloat(result.rows[0].total_revenue) || 0;
  }

  private async getAverageProcessingTime(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<number> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT AVG(EXTRACT(epoch FROM (processed_at - created_at))/60) as avg_processing_time
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3 
        AND status = 'completed'
        AND processed_at IS NOT NULL
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    const result = await this.database.query(query, params);
    return parseFloat(result.rows[0].avg_processing_time) || 0;
  }

  private async getRefunds(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<RefundData[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', t.created_at), 'YYYY-MM') as period,
        COUNT(*) as total_refunds,
        SUM(t.amount) as total_refund_amount,
        CASE 
          WHEN SUM(all_transactions.count) > 0 
          THEN (COUNT(*)::float / SUM(all_transactions.count)::float) * 100
          ELSE 0
        END as refund_rate,
        COALESCE(json_agg(
          json_build_object(
            'reason', t.metadata->>'refund_reason',
            'count', 1,
            'amount', t.amount,
            'percentage', (100.0 / COUNT(*) OVER())
          )
        ), '[]'::json) as reasons
      FROM transactions t
      LEFT JOIN (
        SELECT 
          DATE_TRUNC('month', created_at) as month,
          COUNT(*) as count
        FROM transactions 
        WHERE tenant_id = $1 
          AND created_at >= $2 
          AND created_at <= $3
        GROUP BY DATE_TRUNC('month', created_at)
      ) all_transactions ON all_transactions.month = DATE_TRUNC('month', t.created_at)
      WHERE t.tenant_id = $1 
        AND t.created_at >= $2 
        AND t.created_at <= $3 
        AND t.status = 'refunded'
        AND t.metadata ? 'refund_reason'
    `;

    if (branchId) {
      query += ' AND t.business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE_TRUNC('month', t.created_at)
      ORDER BY period
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      period: row.period,
      totalRefunds: parseInt(row.total_refunds) || 0,
      totalRefundAmount: parseFloat(row.total_refund_amount) || 0,
      refundRate: parseFloat(row.refund_rate) || 0,
      reasons: (row.reasons || []).map((reason: any) => ({
        reason: reason.reason || 'Unknown',
        count: reason.count || 0,
        amount: parseFloat(reason.amount) || 0,
        percentage: parseFloat(reason.percentage) || 0,
      })),
    }));
  }

  private async getPaymentMethods(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<PaymentMethodData[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        method,
        COUNT(*) as total_transactions,
        SUM(amount) as total_revenue,
        AVG(amount) as average_value,
        CASE 
          WHEN COUNT(*) > 0 
          THEN (COUNT(CASE WHEN status = 'completed' THEN 1 END)::float / COUNT(*)::float) * 100
          ELSE 0
        END as success_rate,
        AVG(EXTRACT(epoch FROM (processed_at - created_at))/60) as processing_time
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY method
      ORDER BY total_revenue DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      method: row.method,
      totalTransactions: parseInt(row.total_transactions) || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      averageValue: parseFloat(row.average_value) || 0,
      successRate: parseFloat(row.success_rate) || 0,
      processingTime: parseFloat(row.processing_time) || 0,
    }));
  }

  private async getTransactionTrends(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<TransactionTrend[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as transactions,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as revenue,
        CASE 
          WHEN COUNT(*) > 0 
          THEN (COUNT(CASE WHEN status = 'completed' THEN 1 END)::float / COUNT(*)::float) * 100
          ELSE 0
        END as success_rate,
        AVG(CASE WHEN status = 'completed' THEN amount END) as average_value
      FROM transactions 
      WHERE tenant_id = $1 
        AND created_at >= $2 
        AND created_at <= $3
    `;

    if (branchId) {
      query += ' AND business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY DATE(created_at)
      ORDER BY date
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      date: row.date,
      transactions: parseInt(row.transactions) || 0,
      revenue: parseFloat(row.revenue) || 0,
      successRate: parseFloat(row.success_rate) || 0,
      averageValue: parseFloat(row.average_value) || 0,
    }));
  }

  private async getFailedTransactionAnalysis(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    branchId?: string
  ): Promise<FailedTransactionAnalysis[]> {
    const params = [tenantId, startDate, endDate];
    let query = `
      SELECT 
        COALESCE(t.metadata->>'failure_reason', 'Unknown Error') as reason,
        COUNT(*) as count,
        COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() as percentage,
        SUM(t.amount) as total_amount,
        ARRAY_AGG(DISTINCT t.method) as methods
      FROM transactions t
      WHERE t.tenant_id = $1 
        AND t.created_at >= $2 
        AND t.created_at <= $3 
        AND t.status = 'failed'
    `;

    if (branchId) {
      query += ' AND t.business_id IN (SELECT id FROM businesses WHERE branch_id = $4)';
      params.push(branchId);
    }

    query += `
      GROUP BY t.metadata->>'failure_reason'
      ORDER BY count DESC
    `;

    const result = await this.database.query(query, params);

    return result.rows.map((row) => ({
      reason: row.reason || 'Unknown Error',
      count: parseInt(row.count) || 0,
      percentage: parseFloat(row.percentage) || 0,
      totalAmount: parseFloat(row.total_amount) || 0,
      methods: row.methods || [],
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
