// Domain entities and value objects

export type TenantId = string;
export type UserId = string;
export type EntityId = string;

export interface BaseEntity {
  id: EntityId;
  tenantId: TenantId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface User extends BaseEntity {
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  metadata?: Record<string, unknown>;
}

export type UserRole =
  | 'super_admin'
  | 'tenant_admin'
  | 'owner'
  | 'pos_operator'
  | 'manager'
  | 'delivery_driver'
  | 'supplier_manager'
  | 'merchant_manager'
  | 'customer'
  | 'creator'
  | 'auditor'
  | 'accountant';

export interface Permission {
  resource: string;
  action: string;
  conditions?: Record<string, unknown>;
}

export interface Tenant extends BaseEntity {
  name: string;
  domain: string;
  settings: TenantSettings;
  status: 'active' | 'suspended' | 'inactive';
}

export interface TenantSettings {
  locale: string;
  timezone: string;
  currency: string;
  rtl: boolean;
  features: Record<string, boolean>;
}

// Common types
export interface Address {
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export type PaymentMethod =
  | 'cash'
  | 'card'
  | 'crypto'
  | 'wallet'
  | 'bank_transfer'
  | 'gift_card'
  | 'store_credit'
  | 'employee_meal'
  | 'other';

// Export all domain types - exclude conflicting modules from wildcard exports
// Then explicitly export conflicting types with renamed exports

// Export non-conflicting modules
export * from './inventory';

// Export POS types (excluding conflicts)
export type {
  Branch,
  BranchSettings,
  FloorPlan,
  Floor,
  Table,
  TaxRule as POSTaxRule,
  ReceiptSettings,
  POSSession,
  POSOrder,
  OrderType,
  OrderStatus as POSOrderStatus,
  POSOrderItem,
  OrderItemModifier as POSOrderItemModifier,
  Payment,
  OrderMetadata as POSOrderMetadata,
  SplitBillInfo,
  BillSplit,
  CashDrawer,
  CashTransaction,
  BlindCount,
  CashDenomination,
  Shift,
  Receipt,
  Product,
  ProductVariant as POSProductVariant,
  ProductMetadata,
  Category,
} from './pos';

// Export Delivery types (excluding conflicts)
export type {
  DeliveryOrder,
  DeliveryStatus,
  Driver,
  DriverStatus,
  Route,
  ProofOfDelivery,
  DeliveryMetadata,
  TrendData as DeliveryTrendData,
} from './delivery';

// Export Customer types (excluding conflicts)
export type {
  Customer,
  CustomerPreferences,
  CustomerMetadata,
  Business as CustomerBusiness,
  Wallet,
  WalletTransaction as CustomerWalletTransaction,
  Recommendation,
  RecommendationItem,
} from './customer';

// Export Owner types (excluding conflicts)
export type {
  Business as OwnerBusiness,
  BusinessType,
  BusinessSettings,
  BusinessMetadata,
  OwnerDashboard,
  RevenueMetrics,
  ProfitMetrics,
  CashFlowMetrics,
  InventoryMetrics,
  StaffMetrics,
  DeliveryMetrics,
  SupplierMetrics,
  AIInsight,
  MultiBusinessView,
  BusinessComparison,
  TrendData as OwnerTrendData,
  Report,
  ReportType,
} from './owner';

// Export Supplier types (excluding conflicts)
export type {
  Supplier,
  SupplierLocation,
  Certification,
  CapacityInfo,
  SupplierRating,
  SupplierMetadata,
  Contract,
  PurchaseOrder as SupplierPurchaseOrder,
  PurchaseOrderItem as SupplierPurchaseOrderItem,
  ProductVariant as SupplierProductVariant,
  TrendData as SupplierTrendData,
} from './supplier';

// Re-export conflicting types from inventory with explicit names
export type {
  PurchaseOrder as InventoryPurchaseOrder,
  PurchaseOrderItem as InventoryPurchaseOrderItem,
} from './inventory';

// Re-export conflicting types from delivery with explicit names
export type {
  WalletTransaction as DeliveryWalletTransaction,
} from './delivery';
