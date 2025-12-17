import type { BaseEntity, EntityId, UserId } from './index';
export interface Business extends BaseEntity {
    ownerId: UserId;
    name: string;
    legalName?: string;
    type: BusinessType;
    industry: string;
    branches: EntityId[];
    settings: BusinessSettings;
    status: 'active' | 'inactive' | 'suspended';
    metadata?: BusinessMetadata;
}
export type BusinessType = 'restaurant' | 'cafe' | 'supermarket' | 'retail' | 'warehouse' | 'dark_kitchen' | 'other';
export interface BusinessSettings {
    currency: string;
    timezone: string;
    locale: string;
    taxSettings: TaxSettings;
    features: Record<string, boolean>;
}
export interface TaxSettings {
    enabled: boolean;
    rules: TaxRule[];
    registrationNumber?: string;
}
export interface TaxRule {
    id: string;
    name: string;
    rate: number;
    type: 'percentage' | 'fixed';
    applicableTo: string[];
}
export interface BusinessMetadata {
    registrationNumber?: string;
    licenseNumber?: string;
    website?: string;
    socialMedia?: Record<string, string>;
    foundedYear?: number;
    employeeCount?: number;
}
export interface OwnerDashboard extends BaseEntity {
    businessId: EntityId;
    period: {
        start: Date;
        end: Date;
    };
    revenue: RevenueMetrics;
    profit: ProfitMetrics;
    cashFlow: CashFlowMetrics;
    inventory: InventoryMetrics;
    staff: StaffMetrics;
    delivery: DeliveryMetrics;
    supplier: SupplierMetrics;
    aiInsights: AIInsight[];
}
export interface RevenueMetrics {
    total: number;
    byBranch: Record<EntityId, number>;
    byCategory: Record<string, number>;
    byPaymentMethod: Record<string, number>;
    trends: TrendData[];
    comparison: {
        previous: number;
        change: number;
        changePercent: number;
    };
}
export interface ProfitMetrics {
    revenue: number;
    costOfGoodsSold: number;
    operatingExpenses: number;
    grossProfit: number;
    netProfit: number;
    margin: number;
    trends: TrendData[];
    comparison: {
        previous: number;
        change: number;
        changePercent: number;
    };
}
export interface CashFlowMetrics {
    inflow: number;
    outflow: number;
    net: number;
    byCategory: Record<string, number>;
    trends: TrendData[];
    forecast: CashFlowForecast[];
}
export interface CashFlowForecast {
    date: Date;
    projected: number;
    confidence: number;
}
export interface InventoryMetrics {
    totalValue: number;
    turnoverRate: number;
    byCategory: Record<string, number>;
    lowStockItems: number;
    overstockItems: number;
    wasteValue: number;
    trends: TrendData[];
}
export interface StaffMetrics {
    totalEmployees: number;
    activeShifts: number;
    laborCost: number;
    productivity: number;
    byBranch: Record<EntityId, StaffBranchMetrics>;
    trends: TrendData[];
}
export interface StaffBranchMetrics {
    employees: number;
    activeShifts: number;
    laborCost: number;
}
export interface DeliveryMetrics {
    totalOrders: number;
    completedOrders: number;
    averageDeliveryTime: number;
    deliveryCost: number;
    driverCount: number;
    utilizationRate: number;
    trends: TrendData[];
}
export interface SupplierMetrics {
    totalSpend: number;
    activeSuppliers: number;
    averageLeadTime: number;
    onTimeDeliveryRate: number;
    topSuppliers: SupplierSpend[];
    trends: TrendData[];
}
export interface SupplierSpend {
    supplierId: EntityId;
    name: string;
    spend: number;
    orders: number;
    reliability: number;
}
export interface AIInsight {
    id: string;
    type: 'revenue' | 'profit' | 'inventory' | 'staff' | 'supplier' | 'risk' | 'opportunity';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    confidence: number;
    actionable: boolean;
    actionItems?: string[];
    metadata?: Record<string, unknown>;
}
export interface TrendData {
    date: Date;
    value: number;
}
export interface AIQuery extends BaseEntity {
    businessId: EntityId;
    userId: UserId;
    query: string;
    response: string;
    type: 'question' | 'analysis' | 'prediction' | 'recommendation';
    confidence?: number;
    dataUsed?: string[];
    timestamp: Date;
}
export interface ControlAction extends BaseEntity {
    businessId: EntityId;
    branchId?: EntityId;
    type: ControlActionType;
    initiatedBy: UserId;
    target: string;
    value: unknown;
    status: 'pending' | 'completed' | 'failed';
    executedAt?: Date;
    metadata?: Record<string, unknown>;
}
export type ControlActionType = 'remote_pos_control' | 'user_permission' | 'branch_policy' | 'emergency_shutdown' | 'feature_toggle' | 'price_update' | 'inventory_adjustment';
export interface MultiBusinessView extends BaseEntity {
    ownerId: UserId;
    businesses: Business[];
    aggregatedMetrics: AggregatedMetrics;
    comparison: BusinessComparison[];
    period: {
        start: Date;
        end: Date;
    };
}
export interface AggregatedMetrics {
    totalRevenue: number;
    totalProfit: number;
    totalBranches: number;
    totalEmployees: number;
    averageMargin: number;
    trends: TrendData[];
}
export interface BusinessComparison {
    businessId: EntityId;
    name: string;
    revenue: number;
    profit: number;
    margin: number;
    growth: number;
    rank: number;
}
export interface RiskAlert extends BaseEntity {
    businessId: EntityId;
    branchId?: EntityId;
    type: RiskType;
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    description: string;
    detectedAt: Date;
    resolved: boolean;
    resolvedAt?: Date;
    resolvedBy?: UserId;
    metadata?: Record<string, unknown>;
}
export type RiskType = 'fraud' | 'theft' | 'cash_discrepancy' | 'inventory_shrinkage' | 'supplier_failure' | 'delivery_issue' | 'staff_performance' | 'financial_anomaly';
export interface Report extends BaseEntity {
    businessId: EntityId;
    type: ReportType;
    period: {
        start: Date;
        end: Date;
    };
    format: 'pdf' | 'excel' | 'csv' | 'json';
    status: 'pending' | 'generating' | 'completed' | 'failed';
    fileUrl?: string;
    generatedAt?: Date;
    requestedBy: UserId;
}
export type ReportType = 'revenue' | 'profit_loss' | 'cash_flow' | 'inventory' | 'staff' | 'supplier' | 'delivery' | 'tax' | 'custom';
//# sourceMappingURL=owner.d.ts.map