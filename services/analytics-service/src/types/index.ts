import { UUID } from 'crypto';

// ============================================
// ANALYTICS TYPES
// ============================================

export interface AnalyticsRequest {
  tenantId: UUID;
  userId?: UUID;
  startDate?: Date;
  endDate?: Date;
  branchId?: UUID;
  categoryId?: UUID;
  locationId?: UUID;
  groupBy?: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  filters?: Record<string, any>;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// ============================================
// SALES ANALYTICS
// ============================================

export interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalItems: number;
  averageItemsPerOrder: number;
  revenueGrowth: number;
  orderGrowth: number;
  topProducts: ProductSales[];
  salesByCategory: CategorySales[];
  salesByLocation: LocationSales[];
  salesTrends: SalesTrend[];
  hourlySales: HourlySales[];
  dailySales: DailySales[];
  weeklySales: WeeklySales[];
  monthlySales: MonthlySales[];
}

export interface ProductSales {
  productId: UUID;
  name: string;
  sku: string;
  totalRevenue: number;
  totalQuantity: number;
  averagePrice: number;
  category: string;
}

export interface CategorySales {
  categoryId: UUID;
  name: string;
  totalRevenue: number;
  totalQuantity: number;
  orderCount: number;
  averageOrderValue: number;
}

export interface LocationSales {
  locationId: UUID;
  name: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  branchId: UUID;
}

export interface SalesTrend {
  date: Date;
  revenue: number;
  orders: number;
  growth: number;
}

export interface HourlySales {
  hour: number;
  revenue: number;
  orders: number;
  averageOrderValue: number;
}

export interface DailySales {
  date: Date;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growth: number;
}

export interface WeeklySales {
  week: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growth: number;
}

export interface MonthlySales {
  month: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growth: number;
}

// ============================================
// CUSTOMER ANALYTICS
// ============================================

export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  repeatCustomerRate: number;
  averageCustomerLifetime: number;
  customerLifetimeValue: number;
  customerSegmentation: CustomerSegment[];
  cohortAnalysis: CohortData[];
  churnAnalysis: ChurnData[];
  newCustomersByPeriod: PeriodData[];
  customerRetention: RetentionData[];
}

export interface CustomerSegment {
  segmentId: string;
  name: string;
  totalCustomers: number;
  averageOrderValue: number;
  averageOrdersPerCustomer: number;
  totalRevenue: number;
  retentionRate: number;
}

export interface CohortData {
  cohort: string;
  period: number;
  customers: number;
  retained: number;
  retentionRate: number;
  revenue: number;
}

export interface ChurnData {
  period: string;
  totalCustomers: number;
  churnedCustomers: number;
  churnRate: number;
  lostRevenue: number;
}

export interface PeriodData {
  period: string;
  newCustomers: number;
  totalCustomers: number;
  growth: number;
}

export interface RetentionData {
  cohort: string;
  period: number;
  retentionRate: number;
  customers: number;
}

// ============================================
// INVENTORY ANALYTICS
// ============================================

export interface InventoryMetrics {
  totalProducts: number;
  totalValue: number;
  stockLevels: StockLevel[];
  turnoverRates: TurnoverRate[];
  slowMovingProducts: SlowMovingProduct[];
  stockoutAlerts: StockoutAlert[];
  wasteAndShrinkage: WasteData[];
  reorderSuggestions: ReorderSuggestion[];
  forecastAccuracy: ForecastAccuracy[];
  inventoryValue: InventoryValue[];
}

export interface StockLevel {
  productId: UUID;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  lastMovement: Date;
  daysUntilStockout: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
}

export interface TurnoverRate {
  productId: UUID;
  name: string;
  category: string;
  turnoverRate: number;
  daysInInventory: number;
  value: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface SlowMovingProduct {
  productId: UUID;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  daysSinceLastSale: number;
  value: number;
  movement: 'slow' | 'dead';
}

export interface StockoutAlert {
  productId: UUID;
  name: string;
  sku: string;
  currentStock: number;
  reorderPoint: number;
  lastOrderDate?: Date;
  supplierLeadTime: number;
  priority: 'high' | 'medium' | 'low';
}

export interface WasteData {
  productId: UUID;
  name: string;
  category: string;
  wasteQuantity: number;
  wasteValue: number;
  wasteRate: number;
  reason: string;
  period: string;
}

export interface ReorderSuggestion {
  productId: UUID;
  name: string;
  sku: string;
  currentStock: number;
  suggestedQuantity: number;
  estimatedCost: number;
  urgency: 'immediate' | 'soon' | 'planned';
  reason: string;
}

export interface ForecastAccuracy {
  productId: UUID;
  name: string;
  accuracyRate: number;
  predicted: number;
  actual: number;
  variance: number;
  period: string;
}

export interface InventoryValue {
  category: string;
  totalValue: number;
  totalQuantity: number;
  averageValue: number;
  turnoverRate: number;
}

// ============================================
// DELIVERY ANALYTICS
// ============================================

export interface DeliveryMetrics {
  totalDeliveries: number;
  onTimeDeliveries: number;
  onTimeDeliveryRate: number;
  averageDeliveryTime: number;
  totalDeliveryCost: number;
  costPerDelivery: number;
  driverPerformance: DriverPerformance[];
  routeEfficiency: RouteEfficiency[];
  deliveryTrends: DeliveryTrend[];
  customerSatisfaction: SatisfactionData[];
  deliveryByTime: DeliveryTimeData[];
}

export interface DriverPerformance {
  driverId: UUID;
  name: string;
  totalDeliveries: number;
  onTimeDeliveries: number;
  onTimeRate: number;
  averageDeliveryTime: number;
  totalCost: number;
  averageRating: number;
  performance: 'excellent' | 'good' | 'average' | 'needs_improvement';
}

export interface RouteEfficiency {
  routeId: string;
  distance: number;
  deliveryTime: number;
  deliveriesCount: number;
  fuelCost: number;
  efficiency: number;
  driver: string;
}

export interface DeliveryTrend {
  date: Date;
  deliveries: number;
  onTimeDeliveries: number;
  averageTime: number;
  satisfaction: number;
}

export interface SatisfactionData {
  period: string;
  averageRating: number;
  totalRatings: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface DeliveryTimeData {
  hour: number;
  deliveries: number;
  averageTime: number;
  onTimeRate: number;
}

// ============================================
// PAYMENT ANALYTICS
// ============================================

export interface PaymentMetrics {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  successRate: number;
  totalRevenue: number;
  averageTransactionValue: number;
  processingTime: number;
  refunds: RefundData[];
  paymentMethods: PaymentMethodData[];
  transactionTrends: TransactionTrend[];
  failedTransactionAnalysis: FailedTransactionAnalysis[];
}

export interface RefundData {
  period: string;
  totalRefunds: number;
  totalRefundAmount: number;
  refundRate: number;
  reasons: RefundReason[];
}

export interface RefundReason {
  reason: string;
  count: number;
  amount: number;
  percentage: number;
}

export interface PaymentMethodData {
  method: string;
  totalTransactions: number;
  totalRevenue: number;
  averageValue: number;
  successRate: number;
  processingTime: number;
}

export interface TransactionTrend {
  date: Date;
  transactions: number;
  revenue: number;
  successRate: number;
  averageValue: number;
}

export interface FailedTransactionAnalysis {
  reason: string;
  count: number;
  percentage: number;
  totalAmount: number;
  methods: string[];
}

// ============================================
// REPORTS
// ============================================

export interface ReportRequest {
  type: 'daily' | 'weekly' | 'monthly' | 'annual' | 'custom';
  startDate: Date;
  endDate: Date;
  branchId?: UUID;
  categoryId?: UUID;
  locationId?: UUID;
  format: 'pdf' | 'csv' | 'excel' | 'json';
  sections: ReportSection[];
  includeCharts: boolean;
  emailTo?: string[];
  schedule?: ReportSchedule;
}

export interface ReportSchedule {
  frequency: 'daily' | 'weekly' | 'monthly';
  time: string;
  timezone: string;
  enabled: boolean;
}

export type ReportSection =
  | 'sales_summary'
  | 'customer_summary'
  | 'inventory_summary'
  | 'delivery_summary'
  | 'payment_summary'
  | 'kpi_summary'
  | 'trends'
  | 'forecasts';

export interface ReportData {
  reportId: UUID;
  title: string;
  type: string;
  generatedAt: Date;
  period: {
    startDate: Date;
    endDate: Date;
  };
  summary: ReportSummary;
  sections: Record<string, any>;
  charts: ReportChart[];
}

export interface ReportSummary {
  totalRevenue: number;
  totalOrders: number;
  newCustomers: number;
  averageOrderValue: number;
  keyInsights: string[];
}

export interface ReportChart {
  type: 'line' | 'bar' | 'pie' | 'doughnut';
  title: string;
  data: any;
  options: any;
}

// ============================================
// DASHBOARDS
// ============================================

export interface DashboardData {
  dashboardId: string;
  name: string;
  type: 'executive' | 'operational' | 'financial' | 'inventory' | 'delivery';
  lastUpdated: Date;
  kpis: KPIMetric[];
  widgets: DashboardWidget[];
  filters: DashboardFilters;
}

export interface KPIMetric {
  name: string;
  value: number;
  previousValue: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  unit: string;
  target?: number;
  status: 'good' | 'warning' | 'critical';
}

export interface DashboardWidget {
  id: string;
  type: 'metric' | 'chart' | 'table' | 'alert';
  title: string;
  data: any;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  config: Record<string, any>;
}

export interface DashboardFilters {
  branchId?: UUID;
  dateRange: DateRange;
  categories?: UUID[];
  locations?: UUID[];
  otherFilters?: Record<string, any>;
}

// ============================================
// REAL-TIME METRICS
// ============================================

export interface RealTimeMetrics {
  timestamp: Date;
  todaySales: TodaySales;
  activeOrders: ActiveOrders;
  currentInventory: CurrentInventory;
  driverLocations: DriverLocation[];
  systemStatus: SystemStatus;
}

export interface TodaySales {
  revenue: number;
  orders: number;
  averageOrderValue: number;
  goal: number;
  goalProgress: number;
}

export interface ActiveOrders {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  averageAge: number;
}

export interface CurrentInventory {
  totalProducts: number;
  lowStockAlerts: number;
  outOfStock: number;
  totalValue: number;
  topMovingProducts: TopMovingProduct[];
}

export interface TopMovingProduct {
  productId: UUID;
  name: string;
  quantity: number;
  revenue: number;
}

export interface DriverLocation {
  driverId: UUID;
  name: string;
  location: {
    lat: number;
    lng: number;
  };
  status: 'available' | 'busy' | 'offline';
  currentDeliveries: number;
}

export interface SystemStatus {
  services: Record<string, 'healthy' | 'degraded' | 'down'>;
  uptime: number;
  lastIncident?: Date;
  performance: {
    responseTime: number;
    errorRate: number;
  };
}

// ============================================
// EXPORT TYPES
// ============================================

export interface ExportRequest {
  type: 'report' | 'raw_data' | 'analytics';
  format: 'pdf' | 'csv' | 'excel' | 'json';
  data: any;
  options: ExportOptions;
  emailTo?: string[];
}

export interface ExportOptions {
  includeCharts: boolean;
  includeSummary: boolean;
  dateRange?: DateRange;
  filters?: Record<string, any>;
  maxRecords?: number;
}

// ============================================
// DATA RETENTION
// ============================================

export interface DataRetentionPolicy {
  realTime: {
    retention: number;
    unit: 'hours' | 'days';
    aggregationLevel: 'minute' | 'hour';
  };
  daily: {
    retention: number;
    unit: 'months' | 'years';
  };
  monthly: {
    retention: number;
    unit: 'years' | 'infinite';
  };
  raw: {
    retention: number;
    unit: 'months' | 'years';
  };
}

export interface AggregationJob {
  id: UUID;
  type: 'real_time' | 'daily' | 'monthly';
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: Date;
  completedAt?: Date;
  recordsProcessed: number;
  error?: string;
}

// ============================================
// ANALYTICS ENGINE INTERFACE
// ============================================

export interface AnalyticsEngine {
  // Sales Analytics
  getSalesMetrics(request: AnalyticsRequest): Promise<SalesMetrics>;

  // Customer Analytics
  getCustomerMetrics(request: AnalyticsRequest): Promise<CustomerMetrics>;

  // Inventory Analytics
  getInventoryMetrics(request: AnalyticsRequest): Promise<InventoryMetrics>;

  // Delivery Analytics
  getDeliveryMetrics(request: AnalyticsRequest): Promise<DeliveryMetrics>;

  // Payment Analytics
  getPaymentMetrics(request: AnalyticsRequest): Promise<PaymentMetrics>;

  // Reports
  generateReport(request: ReportRequest): Promise<ReportData>;
  scheduleReport(schedule: ReportSchedule): Promise<boolean>;

  // Dashboards
  getDashboardData(dashboardId: string, filters: DashboardFilters): Promise<DashboardData>;

  // Real-time
  getRealTimeMetrics(tenantId: UUID): Promise<RealTimeMetrics>;

  // Export
  exportData(request: ExportRequest): Promise<string>;

  // Data Management
  cleanupOldData(policy: DataRetentionPolicy): Promise<AggregationJob[]>;
  aggregateData(type: 'real_time' | 'daily' | 'monthly'): Promise<AggregationJob>;
}
