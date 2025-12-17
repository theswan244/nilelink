import type { BaseEntity, EntityId, UserId, PaymentMethod, Address } from './index';
export interface Branch extends BaseEntity {
    name: string;
    businessId: EntityId;
    address: Address;
    currency: string;
    taxRules: TaxRule[];
    settings: BranchSettings;
    status: 'active' | 'inactive' | 'closed';
}
export interface BranchSettings {
    allowDineIn: boolean;
    allowTakeaway: boolean;
    allowDelivery: boolean;
    allowDriveThru: boolean;
    allowPreOrders: boolean;
    tableManagement: boolean;
    floorPlan?: FloorPlan;
    receiptSettings: ReceiptSettings;
    offlineMode: boolean;
}
export interface FloorPlan {
    floors: Floor[];
}
export interface Floor {
    id: string;
    name: string;
    tables: Table[];
}
export interface Table {
    id: string;
    number: string;
    capacity: number;
    status: 'available' | 'occupied' | 'reserved' | 'cleaning';
    currentOrderId?: EntityId;
}
export interface TaxRule {
    id: string;
    name: string;
    rate: number;
    type: 'percentage' | 'fixed';
    applicableTo: string[];
}
export interface ReceiptSettings {
    format: 'qr' | 'email' | 'print' | 'all';
    languages: string[];
    includeLogo: boolean;
    includeQR: boolean;
    footerText?: string;
}
export interface POSSession extends BaseEntity {
    userId: UserId;
    branchId: EntityId;
    deviceId: string;
    openedAt: Date;
    closedAt?: Date;
    status: 'open' | 'closed';
    openingBalance: number;
    closingBalance?: number;
    expectedBalance?: number;
    discrepancy?: number;
    notes?: string;
}
export interface POSOrder extends BaseEntity {
    sessionId: EntityId;
    branchId: EntityId;
    deviceId: string;
    orderNumber: string;
    orderType: OrderType;
    tableId?: EntityId;
    customerId?: EntityId;
    items: POSOrderItem[];
    subtotal: number;
    tax: number;
    discount: number;
    serviceCharge?: number;
    total: number;
    payments: Payment[];
    status: OrderStatus;
    receiptId?: EntityId;
    offlineFlag: boolean;
    syncedAt?: Date;
    metadata?: OrderMetadata;
}
export type OrderType = 'dine_in' | 'takeaway' | 'delivery' | 'drive_thru' | 'pre_order';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled' | 'refunded' | 'voided';
export interface POSOrderItem {
    id: string;
    productId: EntityId;
    variantId?: EntityId;
    name: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    tax: number;
    total: number;
    notes?: string;
    modifiers?: OrderItemModifier[];
}
export interface OrderItemModifier {
    id: string;
    name: string;
    price: number;
}
export interface Payment {
    id: string;
    method: PaymentMethod;
    amount: number;
    reference?: string;
    processedAt: Date;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    metadata?: Record<string, unknown>;
}
export interface OrderMetadata {
    splitBill?: SplitBillInfo;
    employeeMeal?: boolean;
    giftCardId?: EntityId;
    loyaltyPointsUsed?: number;
    promoCode?: string;
}
export interface SplitBillInfo {
    type: 'equal' | 'custom';
    splits: BillSplit[];
}
export interface BillSplit {
    customerId?: EntityId;
    amount: number;
    items: string[];
}
export interface CashDrawer extends BaseEntity {
    sessionId: EntityId;
    branchId: EntityId;
    openingCash: number;
    closingCash?: number;
    transactions: CashTransaction[];
    blindCounts: BlindCount[];
    status: 'open' | 'closed';
}
export interface CashTransaction {
    id: string;
    type: 'sale' | 'refund' | 'deposit' | 'withdrawal' | 'tip';
    amount: number;
    timestamp: Date;
    userId: UserId;
    orderId?: EntityId;
    notes?: string;
}
export interface BlindCount {
    id: string;
    countedBy: UserId;
    countedAt: Date;
    denominations: CashDenomination[];
    total: number;
    discrepancy?: number;
}
export interface CashDenomination {
    value: number;
    quantity: number;
}
export interface Shift extends BaseEntity {
    userId: UserId;
    branchId: EntityId;
    clockIn: Date;
    clockOut?: Date;
    breakStart?: Date;
    breakEnd?: Date;
    status: 'active' | 'completed';
    method: 'pin' | 'nfc' | 'biometric' | 'manual';
}
export interface Receipt extends BaseEntity {
    orderId: EntityId;
    format: 'qr' | 'email' | 'print';
    content: string;
    qrCode?: string;
    sentAt?: Date;
    printedAt?: Date;
    language: string;
}
export interface Product extends BaseEntity {
    branchId: EntityId;
    name: string;
    description?: string;
    categoryId: EntityId;
    sku: string;
    barcode?: string;
    price: number;
    cost?: number;
    variants?: ProductVariant[];
    recipeId?: EntityId;
    taxCategory: string;
    imageUrl?: string;
    status: 'active' | 'inactive' | 'out_of_stock';
    metadata?: ProductMetadata;
}
export interface ProductVariant {
    id: string;
    name: string;
    price: number;
    sku: string;
    barcode?: string;
}
export interface ProductMetadata {
    allergens?: string[];
    nutritionalInfo?: Record<string, unknown>;
    preparationTime?: number;
    tags?: string[];
}
export interface Category extends BaseEntity {
    branchId: EntityId;
    name: string;
    parentId?: EntityId;
    displayOrder: number;
    imageUrl?: string;
}
//# sourceMappingURL=pos.d.ts.map