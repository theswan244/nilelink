// Analytics & Reporting Engine Types

export interface TransactionData {
  id: string;
  amount: number;
  currency: string;
  userId: string;
  merchantId: string;
  timestamp: Date;
  location?: {
    country?: string;
    city?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  paymentMethod: {
    type: 'card' | 'cash' | 'digital_wallet' | 'bank_transfer';
    lastFour?: string;
    brand?: string;
  };
  metadata?: Record<string, unknown>;
}

export interface BusinessContext {
  businessId: string;
  industry: string;
  size: 'small' | 'medium' | 'large';
  location: {
    country: string;
    region: string;
  };
  historicalData?: {
    revenue: number;
    transactions: number;
    customers: number;
  };
}

export interface ForecastContext {
  productId: string;
  seasonality?: {
    type: 'weekly' | 'monthly' | 'yearly';
    pattern: number[];
  };
  externalFactors?: string[];
  promotions?: Array<{
    startDate: Date;
    endDate: Date;
    discount: number;
  }>;
}

export interface PricingContext {
  competitorPrices?: Array<{
    productId: string;
    price: number;
    source: string;
  }>;
  marketConditions?: {
    demandLevel: 'low' | 'medium' | 'high';
    competition: 'low' | 'medium' | 'high';
  };
  costStructure?: {
    baseCost: number;
    overhead: number;
    margin: number;
  };
}

export interface QueryContext {
  userRole: 'admin' | 'manager' | 'analyst' | 'viewer';
  permissions: string[];
  preferredTimezone?: string;
  dataScope?: {
    startDate: Date;
    endDate: Date;
    filters?: Record<string, unknown>;
  };
}

export interface AnalyticsMetrics {
  revenue: {
    current: number;
    previous: number;
    change: number;
    changePercentage: number;
  };
  transactions: {
    current: number;
    previous: number;
    change: number;
  };
  customers: {
    current: number;
    new: number;
    churnRate: number;
  };
  products: {
    totalSold: number;
    topPerformers: Array<{
      id: string;
      name: string;
      revenue: number;
    }>;
  };
}

export interface ReportConfig {
  title: string;
  type: 'dashboard' | 'summary' | 'detailed' | 'comparative';
  timeframe: {
    start: Date;
    end: Date;
    granularity: 'hour' | 'day' | 'week' | 'month';
  };
  metrics: string[];
  filters?: Record<string, unknown>;
  groupBy?: string[];
  format: 'json' | 'pdf' | 'excel' | 'csv';
}

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'kpi';
  title: string;
  config: {
    metric: string;
    chartType?: 'line' | 'bar' | 'pie' | 'area';
    timeframe?: string;
    filters?: Record<string, unknown>;
  };
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  refreshInterval?: number; // seconds
}

export interface RealTimeMetric {
  name: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  timestamp: Date;
  unit?: string;
}

// Extended Request interface for authenticated requests
export interface AuthenticatedRequest {
  user?: {
    userId: string;
    email: string;
    role: string;
    tenantId: string;
    permissions: string[];
  };
}