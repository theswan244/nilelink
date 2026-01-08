import { db } from '@nilelink/db';
import moment from 'moment';

import { DashboardData, DashboardFilters, KPIMetric, DashboardWidget } from '../types';

import { AnalyticsService } from './analytics-service';

export class DashboardService {
  constructor(private database: any) {}

  async getDashboardData(dashboardId: string, filters: DashboardFilters): Promise<DashboardData> {
    const dashboards = {
      executive: this.getExecutiveDashboard,
      operational: this.getOperationalDashboard,
      financial: this.getFinancialDashboard,
      inventory: this.getInventoryDashboard,
      delivery: this.getDeliveryDashboard,
    };

    const dashboardBuilder = dashboards[dashboardId as keyof typeof dashboards];
    if (!dashboardBuilder) {
      throw new Error(`Unknown dashboard: ${dashboardId}`);
    }

    return await dashboardBuilder.call(this, filters);
  }

  private async getExecutiveDashboard(filters: DashboardFilters): Promise<DashboardData> {
    const analyticsService = new AnalyticsService();
    const tenantId = filters.branchId
      ? await this.getTenantIdFromBranch(filters.branchId)
      : filters.branchId || '';

    // Get current period data
    const [salesMetrics, customerMetrics, deliveryMetrics, paymentMetrics] = await Promise.all([
      analyticsService.getSalesMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getCustomerMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getDeliveryMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getPaymentMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
    ]);

    // Get previous period for comparison
    const previousPeriod = {
      startDate: moment(filters.dateRange.startDate)
        .subtract(
          moment(filters.dateRange.endDate).diff(moment(filters.dateRange.startDate), 'days'),
          'days'
        )
        .toDate(),
      endDate: moment(filters.dateRange.startDate).subtract(1, 'days').toDate(),
    };

    const [prevSalesMetrics, prevCustomerMetrics] = await Promise.all([
      analyticsService.getSalesMetrics({
        tenantId,
        startDate: previousPeriod.startDate,
        endDate: previousPeriod.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getCustomerMetrics({
        tenantId,
        startDate: previousPeriod.startDate,
        endDate: previousPeriod.endDate,
        branchId: filters.branchId,
      }),
    ]);

    const kpis: KPIMetric[] = [
      {
        name: 'Total Revenue',
        value: salesMetrics.totalRevenue,
        previousValue: prevSalesMetrics.totalRevenue,
        change: salesMetrics.totalRevenue - prevSalesMetrics.totalRevenue,
        changeType:
          salesMetrics.totalRevenue > prevSalesMetrics.totalRevenue ? 'increase' : 'decrease',
        unit: 'currency',
        target: salesMetrics.totalRevenue * 1.1,
        status: salesMetrics.revenueGrowth > 0 ? 'good' : 'warning',
      },
      {
        name: 'Total Orders',
        value: salesMetrics.totalOrders,
        previousValue: prevSalesMetrics.totalOrders,
        change: salesMetrics.totalOrders - prevSalesMetrics.totalOrders,
        changeType:
          salesMetrics.totalOrders > prevSalesMetrics.totalOrders ? 'increase' : 'decrease',
        unit: 'count',
        status: 'good',
      },
      {
        name: 'Average Order Value',
        value: salesMetrics.averageOrderValue,
        previousValue: prevSalesMetrics.averageOrderValue,
        change: salesMetrics.averageOrderValue - prevSalesMetrics.averageOrderValue,
        changeType:
          salesMetrics.averageOrderValue > prevSalesMetrics.averageOrderValue
            ? 'increase'
            : 'decrease',
        unit: 'currency',
        status: 'good',
      },
      {
        name: 'New Customers',
        value: customerMetrics.newCustomers,
        previousValue: prevCustomerMetrics.newCustomers,
        change: customerMetrics.newCustomers - prevCustomerMetrics.newCustomers,
        changeType:
          customerMetrics.newCustomers > prevCustomerMetrics.newCustomers ? 'increase' : 'decrease',
        unit: 'count',
        status: 'good',
      },
      {
        name: 'On-Time Delivery',
        value: deliveryMetrics.onTimeDeliveryRate,
        previousValue: 85, // Previous period value would be calculated
        change: deliveryMetrics.onTimeDeliveryRate - 85,
        changeType: deliveryMetrics.onTimeDeliveryRate > 85 ? 'increase' : 'decrease',
        unit: 'percentage',
        target: 95,
        status:
          deliveryMetrics.onTimeDeliveryRate >= 95
            ? 'good'
            : deliveryMetrics.onTimeDeliveryRate >= 85
              ? 'warning'
              : 'critical',
      },
      {
        name: 'Payment Success Rate',
        value: paymentMetrics.successRate,
        previousValue: 92, // Previous period value would be calculated
        change: paymentMetrics.successRate - 92,
        changeType: paymentMetrics.successRate > 92 ? 'increase' : 'decrease',
        unit: 'percentage',
        target: 98,
        status:
          paymentMetrics.successRate >= 98
            ? 'good'
            : paymentMetrics.successRate >= 95
              ? 'warning'
              : 'critical',
      },
    ];

    const widgets: DashboardWidget[] = [
      {
        id: 'revenue_chart',
        type: 'chart',
        title: 'Revenue Trend',
        data: {
          type: 'line',
          data: {
            labels: salesMetrics.dailySales.map((d) => moment(d.date).format('MMM DD')),
            datasets: [
              {
                label: 'Revenue',
                data: salesMetrics.dailySales.map((d) => d.revenue),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
              },
            ],
          },
        },
        position: { x: 0, y: 0, width: 6, height: 4 },
        config: {},
      },
      {
        id: 'top_products',
        type: 'table',
        title: 'Top Products',
        data: {
          headers: ['Product', 'Revenue', 'Quantity'],
          rows: salesMetrics.topProducts
            .slice(0, 5)
            .map((p) => [p.name, `$${p.totalRevenue.toFixed(2)}`, p.totalQuantity.toString()]),
        },
        position: { x: 6, y: 0, width: 6, height: 4 },
        config: {},
      },
      {
        id: 'customer_segments',
        type: 'chart',
        title: 'Customer Segments',
        data: {
          type: 'doughnut',
          data: {
            labels: customerMetrics.customerSegmentation.map((s) => s.name),
            datasets: [
              {
                data: customerMetrics.customerSegmentation.map((s) => s.totalCustomers),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
              },
            ],
          },
        },
        position: { x: 0, y: 4, width: 6, height: 4 },
        config: {},
      },
      {
        id: 'delivery_performance',
        type: 'metric',
        title: 'Delivery Performance',
        data: {
          value: deliveryMetrics.onTimeDeliveryRate.toFixed(1) + '%',
          subtitle: `${deliveryMetrics.totalDeliveries} deliveries`,
          trend: deliveryMetrics.onTimeDeliveryRate > 85 ? 'up' : 'down',
        },
        position: { x: 6, y: 4, width: 6, height: 4 },
        config: {},
      },
    ];

    return {
      dashboardId: 'executive',
      name: 'Executive Dashboard',
      type: 'executive',
      lastUpdated: new Date(),
      kpis,
      widgets,
      filters,
    };
  }

  private async getOperationalDashboard(filters: DashboardFilters): Promise<DashboardData> {
    const analyticsService = new AnalyticsService();
    const tenantId = filters.branchId
      ? await this.getTenantIdFromBranch(filters.branchId)
      : filters.branchId || '';

    const [salesMetrics, inventoryMetrics, deliveryMetrics] = await Promise.all([
      analyticsService.getSalesMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getInventoryMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getDeliveryMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
    ]);

    const kpis: KPIMetric[] = [
      {
        name: "Today's Sales",
        value: salesMetrics.todaySales?.revenue || 0,
        previousValue: 0,
        change: 0,
        changeType: 'neutral',
        unit: 'currency',
        status: 'good',
      },
      {
        name: 'Active Orders',
        value: salesMetrics.activeOrders?.total || 0,
        previousValue: 0,
        change: 0,
        changeType: 'neutral',
        unit: 'count',
        status: 'good',
      },
      {
        name: 'Low Stock Alerts',
        value: inventoryMetrics.stockLevels.filter((s) => s.status === 'low_stock').length,
        previousValue: 0,
        change: 0,
        changeType: 'neutral',
        unit: 'count',
        status: 'warning',
      },
      {
        name: 'Active Deliveries',
        value: deliveryMetrics.activeOrders || 0,
        previousValue: 0,
        change: 0,
        changeType: 'neutral',
        unit: 'count',
        status: 'good',
      },
    ];

    const widgets: DashboardWidget[] = [
      {
        id: 'hourly_sales',
        type: 'chart',
        title: 'Hourly Sales Today',
        data: {
          type: 'bar',
          data: {
            labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
            datasets: [
              {
                label: 'Sales',
                data: Array.from({ length: 24 }, () => Math.floor(Math.random() * 1000)),
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
              },
            ],
          },
        },
        position: { x: 0, y: 0, width: 8, height: 4 },
        config: {},
      },
      {
        id: 'stock_alerts',
        type: 'alert',
        title: 'Stock Alerts',
        data: {
          alerts: inventoryMetrics.stockoutAlerts.slice(0, 5).map((alert) => ({
            type: alert.priority,
            message: `${alert.name} is ${alert.currentStock <= 0 ? 'out of stock' : 'low on stock'}`,
          })),
        },
        position: { x: 8, y: 0, width: 4, height: 4 },
        config: {},
      },
      {
        id: 'delivery_status',
        type: 'table',
        title: 'Current Deliveries',
        data: {
          headers: ['Order', 'Driver', 'Status', 'ETA'],
          rows: deliveryMetrics.driverPerformance
            .slice(0, 5)
            .map((d) => [d.name, d.totalDeliveries.toString(), d.performance, 'On Time']),
        },
        position: { x: 0, y: 4, width: 12, height: 4 },
        config: {},
      },
    ];

    return {
      dashboardId: 'operational',
      name: 'Operational Dashboard',
      type: 'operational',
      lastUpdated: new Date(),
      kpis,
      widgets,
      filters,
    };
  }

  private async getFinancialDashboard(filters: DashboardFilters): Promise<DashboardData> {
    const analyticsService = new AnalyticsService();
    const tenantId = filters.branchId
      ? await this.getTenantIdFromBranch(filters.branchId)
      : filters.branchId || '';

    const [salesMetrics, paymentMetrics, inventoryMetrics] = await Promise.all([
      analyticsService.getSalesMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getPaymentMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
      analyticsService.getInventoryMetrics({
        tenantId,
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        branchId: filters.branchId,
      }),
    ]);

    const kpis: KPIMetric[] = [
      {
        name: 'Total Revenue',
        value: salesMetrics.totalRevenue,
        previousValue: salesMetrics.totalRevenue * 0.9, // Mock previous period
        change: salesMetrics.revenueGrowth,
        changeType: salesMetrics.revenueGrowth > 0 ? 'increase' : 'decrease',
        unit: 'currency',
        target: salesMetrics.totalRevenue * 1.15,
        status: 'good',
      },
      {
        name: 'Gross Margin',
        value: 68.5, // Would be calculated from cost vs revenue
        previousValue: 65.2,
        change: 3.3,
        changeType: 'increase',
        unit: 'percentage',
        target: 70,
        status: 'good',
      },
      {
        name: 'Inventory Value',
        value: inventoryMetrics.totalValue,
        previousValue: inventoryMetrics.totalValue * 1.05,
        change: -5.0,
        changeType: 'decrease',
        unit: 'currency',
        status: 'warning',
      },
      {
        name: 'Payment Processing Cost',
        value: paymentMetrics.totalRevenue * 0.029, // 2.9% typical processing fee
        previousValue: 0,
        change: 0,
        changeType: 'neutral',
        unit: 'currency',
        status: 'good',
      },
    ];

    const widgets: DashboardWidget[] = [
      {
        id: 'revenue_breakdown',
        type: 'chart',
        title: 'Revenue Breakdown',
        data: {
          type: 'pie',
          data: {
            labels: ['Sales', 'Delivery Fees', 'Other'],
            datasets: [
              {
                data: [
                  salesMetrics.totalRevenue,
                  salesMetrics.totalRevenue * 0.1,
                  salesMetrics.totalRevenue * 0.05,
                ],
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
              },
            ],
          },
        },
        position: { x: 0, y: 0, width: 6, height: 4 },
        config: {},
      },
      {
        id: 'payment_methods',
        type: 'chart',
        title: 'Payment Methods',
        data: {
          type: 'doughnut',
          data: {
            labels: paymentMetrics.paymentMethods.map((p) => p.method),
            datasets: [
              {
                data: paymentMetrics.paymentMethods.map((p) => p.totalRevenue),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
              },
            ],
          },
        },
        position: { x: 6, y: 0, width: 6, height: 4 },
        config: {},
      },
    ];

    return {
      dashboardId: 'financial',
      name: 'Financial Dashboard',
      type: 'financial',
      lastUpdated: new Date(),
      kpis,
      widgets,
      filters,
    };
  }

  private async getInventoryDashboard(filters: DashboardFilters): Promise<DashboardData> {
    const analyticsService = new AnalyticsService();
    const tenantId = filters.branchId
      ? await this.getTenantIdFromBranch(filters.branchId)
      : filters.branchId || '';

    const inventoryMetrics = await analyticsService.getInventoryMetrics({
      tenantId,
      startDate: filters.dateRange.startDate,
      endDate: filters.dateRange.endDate,
      branchId: filters.branchId,
    });

    const kpis: KPIMetric[] = [
      {
        name: 'Total Products',
        value: inventoryMetrics.totalProducts,
        previousValue: inventoryMetrics.totalProducts * 0.95,
        change: 5,
        changeType: 'increase',
        unit: 'count',
        status: 'good',
      },
      {
        name: 'Inventory Value',
        value: inventoryMetrics.totalValue,
        previousValue: inventoryMetrics.totalValue * 1.02,
        change: -2,
        changeType: 'decrease',
        unit: 'currency',
        status: 'good',
      },
      {
        name: 'Low Stock Items',
        value: inventoryMetrics.stockLevels.filter((s) => s.status === 'low_stock').length,
        previousValue: 15,
        change: -3,
        changeType: 'decrease',
        unit: 'count',
        status:
          inventoryMetrics.stockLevels.filter((s) => s.status === 'low_stock').length < 10
            ? 'good'
            : 'warning',
      },
      {
        name: 'Out of Stock',
        value: inventoryMetrics.stockLevels.filter((s) => s.status === 'out_of_stock').length,
        previousValue: 8,
        change: -2,
        changeType: 'decrease',
        unit: 'count',
        status:
          inventoryMetrics.stockLevels.filter((s) => s.status === 'out_of_stock').length < 5
            ? 'good'
            : 'critical',
      },
    ];

    const widgets: DashboardWidget[] = [
      {
        id: 'stock_levels',
        type: 'chart',
        title: 'Stock Level Distribution',
        data: {
          type: 'bar',
          data: {
            labels: ['In Stock', 'Low Stock', 'Out of Stock', 'Overstocked'],
            datasets: [
              {
                label: 'Products',
                data: [
                  inventoryMetrics.stockLevels.filter((s) => s.status === 'in_stock').length,
                  inventoryMetrics.stockLevels.filter((s) => s.status === 'low_stock').length,
                  inventoryMetrics.stockLevels.filter((s) => s.status === 'out_of_stock').length,
                  inventoryMetrics.stockLevels.filter((s) => s.status === 'overstocked').length,
                ],
                backgroundColor: ['#4CAF50', '#FF9800', '#F44336', '#9C27B0'],
              },
            ],
          },
        },
        position: { x: 0, y: 0, width: 6, height: 4 },
        config: {},
      },
      {
        id: 'turnover_rates',
        type: 'table',
        title: 'Top Turnover Products',
        data: {
          headers: ['Product', 'Turnover Rate', 'Days in Inventory'],
          rows: inventoryMetrics.turnoverRates
            .slice(0, 5)
            .map((t) => [t.name, t.turnoverRate.toFixed(2), t.daysInInventory.toFixed(0)]),
        },
        position: { x: 6, y: 0, width: 6, height: 4 },
        config: {},
      },
    ];

    return {
      dashboardId: 'inventory',
      name: 'Inventory Dashboard',
      type: 'inventory',
      lastUpdated: new Date(),
      kpis,
      widgets,
      filters,
    };
  }

  private async getDeliveryDashboard(filters: DashboardFilters): Promise<DashboardData> {
    const analyticsService = new AnalyticsService();
    const tenantId = filters.branchId
      ? await this.getTenantIdFromBranch(filters.branchId)
      : filters.branchId || '';

    const deliveryMetrics = await analyticsService.getDeliveryMetrics({
      tenantId,
      startDate: filters.dateRange.startDate,
      endDate: filters.dateRange.endDate,
      branchId: filters.branchId,
    });

    const kpis: KPIMetric[] = [
      {
        name: 'Total Deliveries',
        value: deliveryMetrics.totalDeliveries,
        previousValue: deliveryMetrics.totalDeliveries * 0.9,
        change: 10,
        changeType: 'increase',
        unit: 'count',
        status: 'good',
      },
      {
        name: 'On-Time Rate',
        value: deliveryMetrics.onTimeDeliveryRate,
        previousValue: 87.5,
        change: 2.5,
        changeType: 'increase',
        unit: 'percentage',
        target: 95,
        status:
          deliveryMetrics.onTimeDeliveryRate >= 95
            ? 'good'
            : deliveryMetrics.onTimeDeliveryRate >= 85
              ? 'warning'
              : 'critical',
      },
      {
        name: 'Avg Delivery Time',
        value: deliveryMetrics.averageDeliveryTime,
        previousValue: deliveryMetrics.averageDeliveryTime * 1.1,
        change: -10,
        changeType: 'decrease',
        unit: 'minutes',
        target: 30,
        status:
          deliveryMetrics.averageDeliveryTime <= 30
            ? 'good'
            : deliveryMetrics.averageDeliveryTime <= 45
              ? 'warning'
              : 'critical',
      },
      {
        name: 'Cost per Delivery',
        value: deliveryMetrics.costPerDelivery,
        previousValue: deliveryMetrics.costPerDelivery * 1.05,
        change: -5,
        changeType: 'decrease',
        unit: 'currency',
        target: 3.0,
        status: deliveryMetrics.costPerDelivery <= 3.0 ? 'good' : 'warning',
      },
    ];

    const widgets: DashboardWidget[] = [
      {
        id: 'driver_performance',
        type: 'table',
        title: 'Driver Performance',
        data: {
          headers: ['Driver', 'Deliveries', 'On-Time %', 'Avg Time', 'Rating'],
          rows: deliveryMetrics.driverPerformance
            .slice(0, 5)
            .map((d) => [
              d.name,
              d.totalDeliveries.toString(),
              d.onTimeRate.toFixed(1) + '%',
              d.averageDeliveryTime.toFixed(0) + 'min',
              d.averageRating.toFixed(1),
            ]),
        },
        position: { x: 0, y: 0, width: 8, height: 4 },
        config: {},
      },
      {
        id: 'delivery_trends',
        type: 'chart',
        title: 'Delivery Trends',
        data: {
          type: 'line',
          data: {
            labels: deliveryMetrics.deliveryTrends
              .slice(-7)
              .map((t) => moment(t.date).format('MMM DD')),
            datasets: [
              {
                label: 'Deliveries',
                data: deliveryMetrics.deliveryTrends.slice(-7).map((t) => t.deliveries),
                borderColor: '#36A2EB',
                yAxisID: 'y',
              },
              {
                label: 'On-Time %',
                data: deliveryMetrics.deliveryTrends
                  .slice(-7)
                  .map((t) => (t.onTimeDeliveries / t.deliveries) * 100),
                borderColor: '#4BC0C0',
                yAxisID: 'y1',
              },
            ],
          },
        },
        position: { x: 8, y: 0, width: 4, height: 4 },
        config: {},
      },
    ];

    return {
      dashboardId: 'delivery',
      name: 'Delivery Dashboard',
      type: 'delivery',
      lastUpdated: new Date(),
      kpis,
      widgets,
      filters,
    };
  }

  private async getTenantIdFromBranch(branchId: string): Promise<string> {
    const result = await this.database.query('SELECT tenant_id FROM branches WHERE id = $1', [
      branchId,
    ]);
    return result.rows[0]?.tenant_id || branchId;
  }
}
