import { db } from '@nilelink/db';
import moment from 'moment';

import { DataRetentionPolicy, AggregationJob } from '../types';

export class DataRetentionService {
  constructor(private database: any) {}

  async cleanupOldData(policy: DataRetentionPolicy): Promise<AggregationJob[]> {
    const jobs: AggregationJob[] = [];

    try {
      // Real-time data cleanup
      const realTimeJob = await this.cleanupRealTimeData(policy.realTime);
      jobs.push(realTimeJob);

      // Daily aggregates cleanup
      const dailyJob = await this.cleanupDailyAggregates(policy.daily);
      jobs.push(dailyJob);

      // Monthly aggregates cleanup
      const monthlyJob = await this.cleanupMonthlyAggregates(policy.monthly);
      jobs.push(monthlyJob);

      // Raw data cleanup
      const rawDataJob = await this.cleanupRawData(policy.raw);
      jobs.push(rawDataJob);
    } catch (error) {
      console.error('Error during data retention cleanup:', error);
      throw error;
    }

    return jobs;
  }

  async aggregateData(type: 'real_time' | 'daily' | 'monthly'): Promise<AggregationJob> {
    const jobId = this.generateJobId();

    try {
      const job: AggregationJob = {
        id: jobId,
        type,
        status: 'running',
        startedAt: new Date(),
        recordsProcessed: 0,
      };

      await this.updateJobStatus(job);

      let recordsProcessed = 0;

      switch (type) {
        case 'real_time':
          recordsProcessed = await this.aggregateRealTimeData();
          break;
        case 'daily':
          recordsProcessed = await this.aggregateDailyData();
          break;
        case 'monthly':
          recordsProcessed = await this.aggregateMonthlyData();
          break;
      }

      job.status = 'completed';
      job.completedAt = new Date();
      job.recordsProcessed = recordsProcessed;

      await this.updateJobStatus(job);

      return job;
    } catch (error) {
      const job: AggregationJob = {
        id: jobId,
        type,
        status: 'failed',
        startedAt: new Date(),
        completedAt: new Date(),
        recordsProcessed: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      await this.updateJobStatus(job);
      throw error;
    }
  }

  private async cleanupRealTimeData(
    policy: DataRetentionPolicy['realTime']
  ): Promise<AggregationJob> {
    const jobId = this.generateJobId();
    const cutoffDate = this.calculateCutoffDate(policy.retention, policy.unit);

    const job: AggregationJob = {
      id: jobId,
      type: 'real_time',
      status: 'pending',
      recordsProcessed: 0,
    };

    try {
      await this.updateJobStatus(job);

      // Clean up real-time analytics cache
      const deleteQuery = `
        DELETE FROM analytics_cache 
        WHERE data_type = 'real_time' 
        AND created_at < $1
      `;

      const result = await this.database.query(deleteQuery, [cutoffDate]);
      job.recordsProcessed = result.rowCount || 0;
      job.status = 'completed';
      job.completedAt = new Date();
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
    }

    await this.updateJobStatus(job);
    return job;
  }

  private async cleanupDailyAggregates(
    policy: DataRetentionPolicy['daily']
  ): Promise<AggregationJob> {
    const jobId = this.generateJobId();
    const cutoffDate = this.calculateCutoffDate(policy.retention, policy.unit);

    const job: AggregationJob = {
      id: jobId,
      type: 'daily',
      status: 'pending',
      recordsProcessed: 0,
    };

    try {
      await this.updateJobStatus(job);

      // Clean up daily aggregates older than retention period
      const deleteQuery = `
        DELETE FROM analytics_daily_aggregates 
        WHERE date < $1
      `;

      const result = await this.database.query(deleteQuery, [cutoffDate]);
      job.recordsProcessed = result.rowCount || 0;
      job.status = 'completed';
      job.completedAt = new Date();
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
    }

    await this.updateJobStatus(job);
    return job;
  }

  private async cleanupMonthlyAggregates(
    policy: DataRetentionPolicy['monthly']
  ): Promise<AggregationJob> {
    const jobId = this.generateJobId();

    const job: AggregationJob = {
      id: jobId,
      type: 'monthly',
      status: 'pending',
      recordsProcessed: 0,
    };

    try {
      await this.updateJobStatus(job);

      if (policy.unit !== 'infinite') {
        const cutoffDate = this.calculateCutoffDate(policy.retention, policy.unit);

        const deleteQuery = `
          DELETE FROM analytics_monthly_aggregates 
          WHERE date < $1
        `;

        const result = await this.database.query(deleteQuery, [cutoffDate]);
        job.recordsProcessed = result.rowCount || 0;
      } else {
        job.recordsProcessed = 0; // No cleanup for infinite retention
      }

      job.status = 'completed';
      job.completedAt = new Date();
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
    }

    await this.updateJobStatus(job);
    return job;
  }

  private async cleanupRawData(policy: DataRetentionPolicy['raw']): Promise<AggregationJob> {
    const jobId = this.generateJobId();
    const cutoffDate = this.calculateCutoffDate(policy.retention, policy.unit);

    const job: AggregationJob = {
      id: jobId,
      type: 'real_time', // Using real_time type for raw data cleanup
      status: 'pending',
      recordsProcessed: 0,
    };

    try {
      await this.updateJobStatus(job);

      // Clean up old raw transaction data (keeping important business data)
      const deleteQueries = [
        // Clean up old audit logs
        `DELETE FROM audit_logs WHERE created_at < $1 AND table_name NOT IN ('tenants', 'users', 'businesses')`,

        // Clean up old event logs
        `DELETE FROM event_logs WHERE created_at < $1 AND processed = true`,

        // Clean up old session data
        `DELETE FROM pos_sessions WHERE created_at < $1 AND status = 'closed'`,
      ];

      let totalDeleted = 0;
      for (const query of deleteQueries) {
        const result = await this.database.query(query, [cutoffDate]);
        totalDeleted += result.rowCount || 0;
      }

      job.recordsProcessed = totalDeleted;
      job.status = 'completed';
      job.completedAt = new Date();
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
    }

    await this.updateJobStatus(job);
    return job;
  }

  private async aggregateRealTimeData(): Promise<number> {
    // Aggregate minute-level data into hourly data
    const query = `
      INSERT INTO analytics_daily_aggregates (tenant_id, date, data_type, data, created_at)
      SELECT 
        tenant_id,
        DATE_TRUNC('hour', created_at) as hour,
        'hourly_sales' as data_type,
        json_build_object(
          'total_revenue', SUM(total),
          'total_orders', COUNT(*),
          'average_order_value', AVG(total)
        ) as data,
        NOW() as created_at
      FROM pos_orders 
      WHERE created_at >= NOW() - INTERVAL '1 hour'
        AND created_at < NOW() - INTERVAL '1 hour' + INTERVAL '1 minute'
        AND status IN ('completed', 'delivered')
      GROUP BY tenant_id, DATE_TRUNC('hour', created_at)
      ON CONFLICT (tenant_id, date, data_type) 
      DO UPDATE SET 
        data = EXCLUDED.data,
        created_at = NOW()
    `;

    const result = await this.database.query(query);
    return result.rowCount || 0;
  }

  private async aggregateDailyData(): Promise<number> {
    // Aggregate hourly data into daily data
    const query = `
      INSERT INTO analytics_daily_aggregates (tenant_id, date, data_type, data, created_at)
      SELECT 
        tenant_id,
        DATE(analytics_daily_aggregates.date) as date,
        'daily_sales' as data_type,
        json_build_object(
          'total_revenue', SUM((data->>'total_revenue')::numeric),
          'total_orders', SUM((data->>'total_orders')::integer),
          'average_order_value', AVG((data->>'average_order_value')::numeric)
        ) as data,
        NOW() as created_at
      FROM analytics_daily_aggregates
      WHERE date >= CURRENT_DATE - INTERVAL '1 day'
        AND date < CURRENT_DATE
        AND data_type = 'hourly_sales'
      GROUP BY tenant_id, DATE(analytics_daily_aggregates.date)
      ON CONFLICT (tenant_id, date, data_type) 
      DO UPDATE SET 
        data = EXCLUDED.data,
        created_at = NOW()
    `;

    const result = await this.database.query(query);
    return result.rowCount || 0;
  }

  private async aggregateMonthlyData(): Promise<number> {
    // Aggregate daily data into monthly data
    const query = `
      INSERT INTO analytics_monthly_aggregates (tenant_id, date, data_type, data, created_at)
      SELECT 
        tenant_id,
        DATE_TRUNC('month', analytics_daily_aggregates.date) as month,
        'monthly_sales' as data_type,
        json_build_object(
          'total_revenue', SUM((data->>'total_revenue')::numeric),
          'total_orders', SUM((data->>'total_orders')::integer),
          'average_order_value', AVG((data->>'average_order_value')::numeric),
          'days_in_month', COUNT(*),
          'daily_average', SUM((data->>'total_revenue')::numeric) / COUNT(*)
        ) as data,
        NOW() as created_at
      FROM analytics_daily_aggregates
      WHERE date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month'
        AND date < DATE_TRUNC('month', CURRENT_DATE)
        AND data_type = 'daily_sales'
      GROUP BY tenant_id, DATE_TRUNC('month', analytics_daily_aggregates.date)
      ON CONFLICT (tenant_id, date, data_type) 
      DO UPDATE SET 
        data = EXCLUDED.data,
        created_at = NOW()
    `;

    const result = await this.database.query(query);
    return result.rowCount || 0;
  }

  private calculateCutoffDate(
    retention: number,
    unit: 'hours' | 'days' | 'months' | 'years'
  ): Date {
    const now = new Date();

    switch (unit) {
      case 'hours':
        return moment(now).subtract(retention, 'hours').toDate();
      case 'days':
        return moment(now).subtract(retention, 'days').toDate();
      case 'months':
        return moment(now).subtract(retention, 'months').toDate();
      case 'years':
        return moment(now).subtract(retention, 'years').toDate();
      default:
        return moment(now).subtract(retention, 'days').toDate();
    }
  }

  private generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async updateJobStatus(job: AggregationJob): Promise<void> {
    // Store job status in database or cache for monitoring
    try {
      await this.database.query(
        `INSERT INTO aggregation_jobs (id, type, status, started_at, completed_at, records_processed, error, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           started_at = EXCLUDED.started_at,
           completed_at = EXCLUDED.completed_at,
           records_processed = EXCLUDED.records_processed,
           error = EXCLUDED.error`,
        [
          job.id,
          job.type,
          job.status,
          job.startedAt,
          job.completedAt,
          job.recordsProcessed,
          job.error,
        ]
      );
    } catch (error) {
      console.error('Error updating job status:', error);
    }
  }

  // Method to get retention policy for a tenant
  async getRetentionPolicy(tenantId: string): Promise<DataRetentionPolicy> {
    // This would typically fetch from tenant settings
    return {
      realTime: {
        retention: 24,
        unit: 'hours',
        aggregationLevel: 'hour',
      },
      daily: {
        retention: 24,
        unit: 'months',
      },
      monthly: {
        retention: 10,
        unit: 'years',
      },
      raw: {
        retention: 12,
        unit: 'months',
      },
    };
  }

  // Method to update retention policy for a tenant
  async updateRetentionPolicy(tenantId: string, policy: DataRetentionPolicy): Promise<boolean> {
    try {
      // This would typically update tenant settings
      console.log(`Updating retention policy for tenant ${tenantId}:`, policy);
      return true;
    } catch (error) {
      console.error('Error updating retention policy:', error);
      return false;
    }
  }
}
