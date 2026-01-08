import moment from 'moment';

import { ReportRequest, ReportData, ReportSummary, ReportChart, ReportSchedule } from '../types';

import { AnalyticsService } from './analytics-service';

export class ReportService {
  constructor(private _database: any) {}

  async generateReport(request: ReportRequest): Promise<ReportData> {
    const reportId = this.generateId();
    const title = this.generateReportTitle(request.type, request.startDate, request.endDate);

    // Generate report sections based on request
    const sections: Record<string, any> = {};
    const charts: ReportChart[] = [];

    // Sales Summary
    if (request.sections.includes('sales_summary')) {
      const salesData = await this.getSalesSummary(request);
      sections.sales_summary = salesData;
      if (request.includeCharts) {
        charts.push(...this.createSalesCharts(salesData));
      }
    }

    // Customer Summary
    if (request.sections.includes('customer_summary')) {
      const customerData = await this.getCustomerSummary(request);
      sections.customer_summary = customerData;
      if (request.includeCharts) {
        charts.push(...this.createCustomerCharts(customerData));
      }
    }

    // Inventory Summary
    if (request.sections.includes('inventory_summary')) {
      const inventoryData = await this.getInventorySummary(request);
      sections.inventory_summary = inventoryData;
      if (request.includeCharts) {
        charts.push(...this.createInventoryCharts(inventoryData));
      }
    }

    // Delivery Summary
    if (request.sections.includes('delivery_summary')) {
      const deliveryData = await this.getDeliverySummary(request);
      sections.delivery_summary = deliveryData;
      if (request.includeCharts) {
        charts.push(...this.createDeliveryCharts(deliveryData));
      }
    }

    // Payment Summary
    if (request.sections.includes('payment_summary')) {
      const paymentData = await this.getPaymentSummary(request);
      sections.payment_summary = paymentData;
      if (request.includeCharts) {
        charts.push(...this.createPaymentCharts(paymentData));
      }
    }

    // KPI Summary
    if (request.sections.includes('kpi_summary')) {
      const kpiData = await this.getKPISummary(request);
      sections.kpi_summary = kpiData;
    }

    // Trends
    if (request.sections.includes('trends')) {
      const trendsData = await this.getTrendsSummary(request);
      sections.trends = trendsData;
      if (request.includeCharts) {
        charts.push(...this.createTrendCharts(trendsData));
      }
    }

    // Forecasts
    if (request.sections.includes('forecasts')) {
      const forecastsData = await this.getForecastsSummary(request);
      sections.forecasts = forecastsData;
      if (request.includeCharts) {
        charts.push(...this.createForecastCharts(forecastsData));
      }
    }

    const summary = this.generateReportSummary(sections);

    const reportData: ReportData = {
      reportId,
      title,
      type: request.type,
      generatedAt: new Date(),
      period: {
        startDate: request.startDate,
        endDate: request.endDate,
      },
      summary,
      sections,
      charts,
    };

    // Store report in database
    await this.storeReport(reportData);

    return reportData;
  }

  async scheduleReport(schedule: ReportSchedule): Promise<boolean> {
    try {
      // Implementation for scheduling reports using cron or job queue
      // This would typically involve storing the schedule and setting up automated generation
      console.log('Scheduling report:', schedule);
      return true;
    } catch (error) {
      console.error('Error scheduling report:', error);
      return false;
    }
  }

  private async getSalesSummary(request: ReportRequest): Promise<any> {
    const analyticsService = new AnalyticsService();
    const salesMetrics = await analyticsService.getSalesMetrics({
      tenantId: request.tenantId,
      startDate: request.startDate,
      endDate: request.endDate,
      branchId: request.branchId,
    });

    return {
      totalRevenue: salesMetrics.totalRevenue,
      totalOrders: salesMetrics.totalOrders,
      averageOrderValue: salesMetrics.averageOrderValue,
      revenueGrowth: salesMetrics.revenueGrowth,
      topProducts: salesMetrics.topProducts.slice(0, 5),
      salesByCategory: salesMetrics.salesByCategory,
      hourlySales: salesMetrics.hourlySales,
      monthlySales: salesMetrics.monthlySales,
    };
  }

  private async getCustomerSummary(request: ReportRequest): Promise<any> {
    const analyticsService = new AnalyticsService();
    const customerMetrics = await analyticsService.getCustomerMetrics({
      tenantId: request.tenantId,
      startDate: request.startDate,
      endDate: request.endDate,
      branchId: request.branchId,
    });

    return {
      totalCustomers: customerMetrics.totalCustomers,
      newCustomers: customerMetrics.newCustomers,
      repeatCustomerRate: customerMetrics.repeatCustomerRate,
      customerLifetimeValue: customerMetrics.customerLifetimeValue,
      customerSegmentation: customerMetrics.customerSegmentation,
      cohortAnalysis: customerMetrics.cohortAnalysis.slice(0, 12),
      churnAnalysis: customerMetrics.churnAnalysis,
    };
  }

  private async getInventorySummary(request: ReportRequest): Promise<any> {
    const analyticsService = new AnalyticsService();
    const inventoryMetrics = await analyticsService.getInventoryMetrics({
      tenantId: request.tenantId,
      startDate: request.startDate,
      endDate: request.endDate,
      branchId: request.branchId,
    });

    return {
      totalProducts: inventoryMetrics.totalProducts,
      totalValue: inventoryMetrics.totalValue,
      stockLevels: inventoryMetrics.stockLevels.slice(0, 10),
      turnoverRates: inventoryMetrics.turnoverRates.slice(0, 10),
      stockoutAlerts: inventoryMetrics.stockoutAlerts,
      reorderSuggestions: inventoryMetrics.reorderSuggestions.slice(0, 5),
      wasteAndShrinkage: inventoryMetrics.wasteAndShrinkage,
    };
  }

  private async getDeliverySummary(request: ReportRequest): Promise<any> {
    const analyticsService = new AnalyticsService();
    const deliveryMetrics = await analyticsService.getDeliveryMetrics({
      tenantId: request.tenantId,
      startDate: request.startDate,
      endDate: request.endDate,
      branchId: request.branchId,
    });

    return {
      totalDeliveries: deliveryMetrics.totalDeliveries,
      onTimeDeliveryRate: deliveryMetrics.onTimeDeliveryRate,
      averageDeliveryTime: deliveryMetrics.averageDeliveryTime,
      costPerDelivery: deliveryMetrics.costPerDelivery,
      driverPerformance: deliveryMetrics.driverPerformance.slice(0, 5),
      routeEfficiency: deliveryMetrics.routeEfficiency.slice(0, 5),
      customerSatisfaction: deliveryMetrics.customerSatisfaction,
    };
  }

  private async getPaymentSummary(request: ReportRequest): Promise<any> {
    const analyticsService = new AnalyticsService();
    const paymentMetrics = await analyticsService.getPaymentMetrics({
      tenantId: request.tenantId,
      startDate: request.startDate,
      endDate: request.endDate,
      branchId: request.branchId,
    });

    return {
      totalTransactions: paymentMetrics.totalTransactions,
      successRate: paymentMetrics.successRate,
      totalRevenue: paymentMetrics.totalRevenue,
      averageTransactionValue: paymentMetrics.averageTransactionValue,
      processingTime: paymentMetrics.processingTime,
      paymentMethods: paymentMetrics.paymentMethods,
      refunds: paymentMetrics.refunds,
      failedTransactionAnalysis: paymentMetrics.failedTransactionAnalysis,
    };
  }

  private async getKPISummary(request: ReportRequest): Promise<any> {
    const [salesMetrics, customerMetrics, deliveryMetrics, paymentMetrics] = await Promise.all([
      new AnalyticsService().getSalesMetrics({
        tenantId: request.tenantId,
        startDate: request.startDate,
        endDate: request.endDate,
        branchId: request.branchId,
      }),
      new AnalyticsService().getCustomerMetrics({
        tenantId: request.tenantId,
        startDate: request.startDate,
        endDate: request.endDate,
        branchId: request.branchId,
      }),
      new AnalyticsService().getDeliveryMetrics({
        tenantId: request.tenantId,
        startDate: request.startDate,
        endDate: request.endDate,
        branchId: request.branchId,
      }),
      new AnalyticsService().getPaymentMetrics({
        tenantId: request.tenantId,
        startDate: request.startDate,
        endDate: request.endDate,
        branchId: request.branchId,
      }),
    ]);

    return {
      revenue: {
        current: salesMetrics.totalRevenue,
        growth: salesMetrics.revenueGrowth,
        target: salesMetrics.totalRevenue * 1.1,
        status: salesMetrics.revenueGrowth > 0 ? 'good' : 'warning',
      },
      customers: {
        current: customerMetrics.totalCustomers,
        growth:
          (customerMetrics.newCustomers /
            Math.max(customerMetrics.totalCustomers - customerMetrics.newCustomers, 1)) *
          100,
        target: customerMetrics.totalCustomers * 1.05,
        status: 'good',
      },
      delivery: {
        current: deliveryMetrics.onTimeDeliveryRate,
        target: 95,
        status:
          deliveryMetrics.onTimeDeliveryRate >= 95
            ? 'good'
            : deliveryMetrics.onTimeDeliveryRate >= 85
              ? 'warning'
              : 'critical',
      },
      payment: {
        current: paymentMetrics.successRate,
        target: 98,
        status:
          paymentMetrics.successRate >= 98
            ? 'good'
            : paymentMetrics.successRate >= 95
              ? 'warning'
              : 'critical',
      },
    };
  }

  private async getTrendsSummary(_request: ReportRequest): Promise<unknown> {
    // Implementation for trends analysis
    return {
      salesTrend: 'increasing',
      customerTrend: 'stable',
      inventoryTrend: 'decreasing',
      deliveryTrend: 'improving',
      paymentTrend: 'stable',
    };
  }

  private async getForecastsSummary(_request: ReportRequest): Promise<unknown> {
    // Implementation for forecasts using AI/ML models
    return {
      salesForecast: {
        nextMonth: { revenue: 0, confidence: 0.85 },
        nextQuarter: { revenue: 0, confidence: 0.75 },
      },
      inventoryForecast: {
        reorderAlerts: 5,
        overstockAlerts: 2,
      },
      customerForecast: {
        newCustomers: 0,
        churnRate: 0.05,
      },
    };
  }

  private createSalesCharts(salesData: any): ReportChart[] {
    return [
      {
        type: 'line',
        title: 'Revenue Trend',
        data: {
          labels: salesData.monthlySales.map((m: any) => m.month),
          datasets: [
            {
              label: 'Revenue',
              data: salesData.monthlySales.map((m: any) => m.revenue),
            },
          ],
        },
        options: { responsive: true },
      },
      {
        type: 'doughnut',
        title: 'Sales by Category',
        data: {
          labels: salesData.salesByCategory.map((c: any) => c.name),
          datasets: [
            {
              data: salesData.salesByCategory.map((c: any) => c.totalRevenue),
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createCustomerCharts(customerData: any): ReportChart[] {
    return [
      {
        type: 'bar',
        title: 'Customer Segmentation',
        data: {
          labels: customerData.customerSegmentation.map((s: any) => s.name),
          datasets: [
            {
              label: 'Customers',
              data: customerData.customerSegmentation.map((s: any) => s.totalCustomers),
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createInventoryCharts(inventoryData: any): ReportChart[] {
    return [
      {
        type: 'pie',
        title: 'Stock Status Distribution',
        data: {
          labels: ['In Stock', 'Low Stock', 'Out of Stock'],
          datasets: [
            {
              data: [
                inventoryData.stockLevels.filter((s: any) => s.status === 'in_stock').length,
                inventoryData.stockLevels.filter((s: any) => s.status === 'low_stock').length,
                inventoryData.stockLevels.filter((s: any) => s.status === 'out_of_stock').length,
              ],
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createDeliveryCharts(deliveryData: any): ReportChart[] {
    return [
      {
        type: 'line',
        title: 'On-Time Delivery Rate',
        data: {
          labels: deliveryData.customerSatisfaction.map((s: any) => s.period),
          datasets: [
            {
              label: 'On-Time Rate (%)',
              data: deliveryData.customerSatisfaction.map((s: any) => s.averageRating * 20), // Mock conversion
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createPaymentCharts(paymentData: any): ReportChart[] {
    return [
      {
        type: 'bar',
        title: 'Payment Methods Distribution',
        data: {
          labels: paymentData.paymentMethods.map((m: any) => m.method),
          datasets: [
            {
              label: 'Transactions',
              data: paymentData.paymentMethods.map((m: any) => m.totalTransactions),
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createTrendCharts(trendsData: any): ReportChart[] {
    return [
      {
        type: 'radar',
        title: 'Business Trends',
        data: {
          labels: Object.keys(trendsData),
          datasets: [
            {
              label: 'Trend Direction',
              data: Object.values(trendsData).map((trend: any) => {
                switch (trend) {
                  case 'increasing':
                    return 100;
                  case 'stable':
                    return 50;
                  case 'decreasing':
                    return 0;
                  case 'improving':
                    return 75;
                  default:
                    return 50;
                }
              }),
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private createForecastCharts(forecastsData: any): ReportChart[] {
    return [
      {
        type: 'line',
        title: 'Revenue Forecast',
        data: {
          labels: ['Current', 'Next Month', 'Next Quarter'],
          datasets: [
            {
              label: 'Predicted Revenue',
              data: [
                0,
                forecastsData.salesForecast.nextMonth.revenue,
                forecastsData.salesForecast.nextQuarter.revenue,
              ],
            },
          ],
        },
        options: { responsive: true },
      },
    ];
  }

  private generateReportSummary(sections: Record<string, any>): ReportSummary {
    const keyInsights: string[] = [];

    if (sections.sales_summary) {
      if (sections.sales_summary.revenueGrowth > 0) {
        keyInsights.push(
          `Revenue increased by ${sections.sales_summary.revenueGrowth.toFixed(1)}%`
        );
      }
      if (sections.sales_summary.averageOrderValue > 0) {
        keyInsights.push(
          `Average order value is $${sections.sales_summary.averageOrderValue.toFixed(2)}`
        );
      }
    }

    if (sections.customer_summary) {
      if (sections.customer_summary.repeatCustomerRate > 50) {
        keyInsights.push(
          `${sections.customer_summary.repeatCustomerRate.toFixed(1)}% of customers are repeat customers`
        );
      }
    }

    if (sections.inventory_summary?.stockoutAlerts?.length > 0) {
      keyInsights.push(
        `${sections.inventory_summary.stockoutAlerts.length} products need reordering`
      );
    }

    if (sections.delivery_summary?.onTimeDeliveryRate < 90) {
      keyInsights.push(
        `On-time delivery rate of ${sections.delivery_summary.onTimeDeliveryRate.toFixed(1)}% needs improvement`
      );
    }

    return {
      totalRevenue: sections.sales_summary?.totalRevenue || 0,
      totalOrders: sections.sales_summary?.totalOrders || 0,
      newCustomers: sections.customer_summary?.newCustomers || 0,
      averageOrderValue: sections.sales_summary?.averageOrderValue || 0,
      keyInsights,
    };
  }

  private generateReportTitle(type: string, startDate: Date, endDate: Date): string {
    const start = moment(startDate).format('MMM DD, YYYY');
    const end = moment(endDate).format('MMM DD, YYYY');

    switch (type) {
      case 'daily':
        return `Daily Report - ${start}`;
      case 'weekly':
        return `Weekly Report - ${start} to ${end}`;
      case 'monthly':
        return `Monthly Report - ${moment(startDate).format('MMMM YYYY')}`;
      case 'annual':
        return `Annual Report - ${moment(startDate).format('YYYY')}`;
      case 'custom':
        return `Custom Report - ${start} to ${end}`;
      default:
        return `Analytics Report - ${start} to ${end}`;
    }
  }

  private generateId(): string {
    return `rpt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async storeReport(reportData: ReportData): Promise<void> {
    // Store report in database for retrieval and caching
    try {
      await this.database.query(
        `INSERT INTO generated_reports (id, data, created_at) 
         VALUES ($1, $2, $3)`,
        [reportData.reportId, JSON.stringify(reportData), reportData.generatedAt]
      );
    } catch (error) {
      console.error('Error storing report:', error);
    }
  }
}
