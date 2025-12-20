import { db } from '@nilelink/db';
import moment from 'moment';

import {
  AnalyticsEngine,
  AnalyticsRequest,
  SalesMetrics,
  CustomerMetrics,
  InventoryMetrics,
  DeliveryMetrics,
  PaymentMetrics,
  ReportRequest,
  ReportData,
  DashboardData,
  DashboardFilters,
  RealTimeMetrics,
  ExportRequest,
  DataRetentionPolicy,
  AggregationJob,
} from '../types';

import { CustomerAnalyticsService } from './customer-analytics';
import { DashboardService } from './dashboard-service';
import { DataRetentionService } from './data-retention-service';
import { DeliveryAnalyticsService } from './delivery-analytics';
import { ExportService } from './export-service';
import { InventoryAnalyticsService } from './inventory-analytics';
import { PaymentAnalyticsService } from './payment-analytics';
import { RealTimeService } from './real-time-service';
import { ReportService } from './report-service';
import { SalesAnalyticsService } from './sales-analytics';

export class AnalyticsService implements AnalyticsEngine {
  private salesAnalytics: SalesAnalyticsService;
  private customerAnalytics: CustomerAnalyticsService;
  private inventoryAnalytics: InventoryAnalyticsService;
  private deliveryAnalytics: DeliveryAnalyticsService;
  private paymentAnalytics: PaymentAnalyticsService;
  private reportService: ReportService;
  private dashboardService: DashboardService;
  private realTimeService: RealTimeService;
  private exportService: ExportService;
  private dataRetentionService: DataRetentionService;

  constructor() {
    this.salesAnalytics = new SalesAnalyticsService(db);
    this.customerAnalytics = new CustomerAnalyticsService(db);
    this.inventoryAnalytics = new InventoryAnalyticsService(db);
    this.deliveryAnalytics = new DeliveryAnalyticsService(db);
    this.paymentAnalytics = new PaymentAnalyticsService(db);
    this.reportService = new ReportService(db);
    this.dashboardService = new DashboardService(db);
    this.realTimeService = new RealTimeService(db);
    this.exportService = new ExportService(db);
    this.dataRetentionService = new DataRetentionService(db);
  }

  // Sales Analytics
  async getSalesMetrics(request: AnalyticsRequest): Promise<SalesMetrics> {
    return this.salesAnalytics.getMetrics(request);
  }

  // Customer Analytics
  async getCustomerMetrics(request: AnalyticsRequest): Promise<CustomerMetrics> {
    return this.customerAnalytics.getMetrics(request);
  }

  // Inventory Analytics
  async getInventoryMetrics(request: AnalyticsRequest): Promise<InventoryMetrics> {
    return this.inventoryAnalytics.getMetrics(request);
  }

  // Delivery Analytics
  async getDeliveryMetrics(request: AnalyticsRequest): Promise<DeliveryMetrics> {
    return this.deliveryAnalytics.getMetrics(request);
  }

  // Payment Analytics
  async getPaymentMetrics(request: AnalyticsRequest): Promise<PaymentMetrics> {
    return this.paymentAnalytics.getMetrics(request);
  }

  // Reports
  async generateReport(request: ReportRequest): Promise<ReportData> {
    return this.reportService.generateReport(request);
  }

  async scheduleReport(schedule: any): Promise<boolean> {
    return this.reportService.scheduleReport(schedule);
  }

  // Dashboards
  async getDashboardData(dashboardId: string, filters: DashboardFilters): Promise<DashboardData> {
    return this.dashboardService.getDashboardData(dashboardId, filters);
  }

  // Real-time
  async getRealTimeMetrics(tenantId: string): Promise<RealTimeMetrics> {
    return this.realTimeService.getMetrics(tenantId);
  }

  // Export
  async exportData(request: ExportRequest): Promise<string> {
    return this.exportService.exportData(request);
  }

  // Data Management
  async cleanupOldData(policy: DataRetentionPolicy): Promise<AggregationJob[]> {
    return this.dataRetentionService.cleanupOldData(policy);
  }

  async aggregateData(type: 'real_time' | 'daily' | 'monthly'): Promise<AggregationJob> {
    return this.dataRetentionService.aggregateData(type);
  }

  // Utility method to validate request parameters
  private validateRequest(request: AnalyticsRequest): void {
    if (!request.tenantId) {
      throw new Error('Tenant ID is required');
    }

    if (request.startDate && request.endDate && request.startDate > request.endDate) {
      throw new Error('Start date must be before end date');
    }

    if (!request.groupBy) {
      request.groupBy = 'day';
    }
  }

  // Method to get date range for queries
  protected getDateRange(request: AnalyticsRequest): { startDate: Date; endDate: Date } {
    const endDate = request.endDate || new Date();
    const startDate = request.startDate || moment(endDate).subtract(30, 'days').toDate();

    return { startDate, endDate };
  }

  // Method to build WHERE clause for queries
  protected buildWhereClause(_request: AnalyticsRequest, tableAlias = ''): { whereClause: string; params: unknown[] } {
    const conditions: string[] = [];
    const alias = tableAlias ? `${tableAlias}.` : '';

    conditions.push(`${alias}tenant_id = $1`);
    const params: unknown[] = [_request.tenantId];

    if (_request.branchId) {
      conditions.push(`${alias}branch_id = $2`);
      params.push(_request.branchId);
    }

    if (_request.startDate) {
      conditions.push(`${alias}created_at >= ${params.length + 1}`);
      params.push(_request.startDate);
    }

    if (_request.endDate) {
      conditions.push(`${alias}created_at <= ${params.length + 1}`);
      params.push(_request.endDate);
    }

    return { whereClause: conditions.join(' AND '), params };
  }

  // Method to get group by clause
  protected getGroupByClause(groupBy: string): string {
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
        return 'DATE(created_at)';
    }
  }
}
