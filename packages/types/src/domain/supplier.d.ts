import type { BaseEntity, EntityId, UserId, Address } from './index';
export interface Supplier extends BaseEntity {
    name: string;
    legalName?: string;
    contactEmail: string;
    contactPhone: string;
    address: Address;
    locations: SupplierLocation[];
    certifications: Certification[];
    capacity: CapacityInfo;
    leadTime: number;
    minOrderQuantity: number;
    rating: SupplierRating;
    status: 'active' | 'inactive' | 'suspended' | 'pending_verification';
    metadata?: SupplierMetadata;
}
export interface SupplierLocation {
    id: string;
    type: 'factory' | 'warehouse' | 'office';
    address: Address;
    capacity?: number;
}
export interface Certification {
    type: 'food_safety' | 'halal' | 'organic' | 'iso' | 'other';
    name: string;
    issuer: string;
    issuedAt: Date;
    expiresAt?: Date;
    certificateUrl?: string;
}
export interface CapacityInfo {
    dailyCapacity?: number;
    monthlyCapacity?: number;
    unit: string;
    peakCapacity?: number;
}
export interface SupplierRating {
    deliveryReliability: number;
    qualityScore: number;
    priceCompetitiveness: number;
    overallScore: number;
    totalOrders: number;
    onTimeDeliveryRate: number;
    fillRate: number;
    defectRate: number;
    disputeCount: number;
}
export interface SupplierMetadata {
    yearsInBusiness?: number;
    employeeCount?: number;
    languages?: string[];
    paymentTerms?: string;
    specialties?: string[];
}
export interface SupplierProduct extends BaseEntity {
    supplierId: EntityId;
    name: string;
    sku: string;
    barcode?: string;
    description?: string;
    category: string;
    variants: ProductVariant[];
    pricing: PricingModel;
    stock: StockInfo;
    minOrderQuantity: number;
    leadTime: number;
    images: string[];
    specifications?: Record<string, unknown>;
    complianceDocs?: string[];
    status: 'active' | 'inactive' | 'out_of_stock';
}
export interface ProductVariant {
    id: string;
    name: string;
    sku: string;
    attributes: Record<string, string>;
}
export interface PricingModel {
    type: 'fixed' | 'tiered' | 'volume' | 'time_based' | 'market_driven';
    basePrice: number;
    currency: string;
    tiers?: PriceTier[];
    contractPrice?: number;
    marketPrice?: number;
    lastUpdated: Date;
}
export interface PriceTier {
    minQuantity: number;
    maxQuantity?: number;
    price: number;
    discount?: number;
}
export interface StockInfo {
    available: number;
    reserved: number;
    incoming?: number;
    warehouseId?: EntityId;
    batchInfo?: BatchStockInfo[];
    lastUpdated: Date;
    confidence: 'high' | 'medium' | 'low';
}
export interface BatchStockInfo {
    batchId: string;
    quantity: number;
    expiryDate?: Date;
    location?: string;
}
export interface Contract extends BaseEntity {
    supplierId: EntityId;
    buyerId: EntityId;
    type: 'fixed_term' | 'volume_commitment' | 'price_indexed' | 'sla_based';
    startDate: Date;
    endDate?: Date;
    pricingRules: ContractPricingRule[];
    volumeCommitment?: VolumeCommitment;
    sla: ServiceLevelAgreement;
    status: 'draft' | 'active' | 'expired' | 'terminated';
    autoRenew?: boolean;
    metadata?: ContractMetadata;
}
export interface ContractPricingRule {
    productId?: EntityId;
    category?: string;
    price: number;
    discount?: number;
    conditions?: Record<string, unknown>;
}
export interface VolumeCommitment {
    minQuantity: number;
    period: 'monthly' | 'quarterly' | 'yearly';
    currentQuantity: number;
    penalties?: PenaltyRule[];
}
export interface PenaltyRule {
    condition: string;
    penalty: number;
    type: 'percentage' | 'fixed';
}
export interface ServiceLevelAgreement {
    deliveryTime: number;
    fillRate: number;
    qualityThreshold: number;
    penalties?: PenaltyRule[];
    incentives?: IncentiveRule[];
}
export interface IncentiveRule {
    condition: string;
    reward: number;
    type: 'percentage' | 'fixed';
}
export interface ContractMetadata {
    renewalDate?: Date;
    riskScore?: number;
    savings?: number;
    notes?: string;
}
export interface PurchaseOrder extends BaseEntity {
    buyerId: EntityId;
    supplierId: EntityId;
    contractId?: EntityId;
    items: PurchaseOrderItem[];
    subtotal: number;
    tax: number;
    shipping?: number;
    total: number;
    currency: string;
    status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'fulfilled' | 'cancelled';
    expectedDeliveryDate?: Date;
    fulfillmentMode: 'supplier_delivery' | 'nilelink_delivery' | 'buyer_pickup' | 'cross_dock';
    createdBy: UserId;
    confirmedAt?: Date;
    fulfilledAt?: Date;
    notes?: string;
}
export interface PurchaseOrderItem {
    productId: EntityId;
    supplierProductId: EntityId;
    quantity: number;
    unit: string;
    unitPrice: number;
    discount?: number;
    total: number;
    receivedQuantity?: number;
    status: 'pending' | 'confirmed' | 'partial' | 'fulfilled' | 'cancelled';
}
export interface RFQ extends BaseEntity {
    buyerId: EntityId;
    items: RFQItem[];
    deadline: Date;
    status: 'open' | 'closed' | 'awarded';
    awardedTo?: EntityId;
    createdBy: UserId;
}
export interface RFQItem {
    productId: EntityId;
    description: string;
    quantity: number;
    unit: string;
    specifications?: Record<string, unknown>;
}
export interface RFQResponse extends BaseEntity {
    rfqId: EntityId;
    supplierId: EntityId;
    items: RFQResponseItem[];
    total: number;
    leadTime: number;
    validity: Date;
    status: 'submitted' | 'accepted' | 'rejected';
    submittedAt: Date;
}
export interface RFQResponseItem {
    rfqItemId: string;
    unitPrice: number;
    quantity: number;
    notes?: string;
}
export interface SupplierPayment extends BaseEntity {
    purchaseOrderId: EntityId;
    supplierId: EntityId;
    amount: number;
    currency: string;
    method: 'net_terms' | 'partial' | 'escrow' | 'immediate';
    terms?: PaymentTerms;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    dueDate?: Date;
    paidAt?: Date;
    transactionId?: string;
}
export interface PaymentTerms {
    netDays: number;
    discountDays?: number;
    discountPercentage?: number;
}
export interface SupplierInvoice extends BaseEntity {
    purchaseOrderId: EntityId;
    supplierId: EntityId;
    invoiceNumber: string;
    items: InvoiceItem[];
    subtotal: number;
    tax: number;
    total: number;
    currency: string;
    status: 'draft' | 'sent' | 'paid' | 'disputed';
    issuedAt: Date;
    dueDate: Date;
    paidAt?: Date;
    fileUrl?: string;
}
export interface InvoiceItem {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}
export interface SupplierAnalytics {
    supplierId: EntityId;
    period: {
        start: Date;
        end: Date;
    };
    metrics: {
        totalOrders: number;
        totalRevenue: number;
        onTimeDeliveryRate: number;
        fillRate: number;
        averageLeadTime: number;
        defectRate: number;
        priceStability: number;
        disputeCount: number;
    };
    trends: {
        orderVolume: TrendData[];
        revenue: TrendData[];
        quality: TrendData[];
    };
}
export interface TrendData {
    date: Date;
    value: number;
}
//# sourceMappingURL=supplier.d.ts.map