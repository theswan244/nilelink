import type { BaseEntity, EntityId, UserId } from './index';
export interface Warehouse extends BaseEntity {
    name: string;
    branchId?: EntityId;
    address: Address;
    type: 'main' | 'branch' | 'storage' | 'cold_storage';
    capacity?: number;
    status: 'active' | 'inactive';
}
export interface InventoryItem extends BaseEntity {
    productId: EntityId;
    warehouseId: EntityId;
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    unit: string;
    reorderPoint: number;
    reorderQuantity: number;
    lastCountedAt?: Date;
    status: 'active' | 'low_stock' | 'out_of_stock' | 'overstock';
}
export interface InventoryBatch extends BaseEntity {
    inventoryItemId: EntityId;
    batchNumber: string;
    quantity: number;
    expiryDate?: Date;
    manufactureDate?: Date;
    cost: number;
    supplierId?: EntityId;
    origin?: string;
    status: 'active' | 'expired' | 'consumed' | 'wasted';
    metadata?: BatchMetadata;
}
export interface BatchMetadata {
    certifications?: string[];
    traceability?: TraceabilityInfo;
    temperature?: number;
    humidity?: number;
}
export interface TraceabilityInfo {
    sourceOrigin: string;
    processingSteps: ProcessingStep[];
    transportMilestones: TransportMilestone[];
}
export interface ProcessingStep {
    step: string;
    location: string;
    timestamp: Date;
    operator?: string;
}
export interface TransportMilestone {
    location: string;
    timestamp: Date;
    carrier?: string;
    temperature?: number;
}
export interface Recipe extends BaseEntity {
    productId: EntityId;
    name: string;
    ingredients: RecipeIngredient[];
    yield: number;
    unit: string;
    instructions?: string;
    cost?: number;
}
export interface RecipeIngredient {
    ingredientId: EntityId;
    quantity: number;
    unit: string;
    wasteFactor?: number;
}
export interface Ingredient extends BaseEntity {
    name: string;
    category: string;
    unit: string;
    baseUnit: string;
    conversionFactor: number;
    storageType: 'dry' | 'cold' | 'frozen' | 'ambient';
    shelfLife?: number;
    allergenInfo?: string[];
}
export interface StockMovement extends BaseEntity {
    type: StockMovementType;
    inventoryItemId: EntityId;
    batchId?: EntityId;
    quantity: number;
    unit: string;
    reason: string;
    referenceId?: EntityId;
    userId: UserId;
    warehouseId: EntityId;
    cost?: number;
    timestamp: Date;
    notes?: string;
}
export type StockMovementType = 'purchase' | 'sale' | 'waste' | 'theft' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'production' | 'consumption';
export interface StockTransfer extends BaseEntity {
    fromWarehouseId: EntityId;
    toWarehouseId: EntityId;
    items: TransferItem[];
    status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
    requestedBy: UserId;
    approvedBy?: UserId;
    shippedAt?: Date;
    receivedAt?: Date;
    notes?: string;
}
export interface TransferItem {
    inventoryItemId: EntityId;
    batchId?: EntityId;
    quantity: number;
    unit: string;
    receivedQuantity?: number;
}
export interface StockAdjustment extends BaseEntity {
    inventoryItemId: EntityId;
    batchId?: EntityId;
    quantityBefore: number;
    quantityAfter: number;
    difference: number;
    reason: string;
    userId: UserId;
    approvedBy?: UserId;
    notes?: string;
}
export interface PurchaseOrder extends BaseEntity {
    supplierId: EntityId;
    warehouseId: EntityId;
    items: PurchaseOrderItem[];
    subtotal: number;
    tax: number;
    shipping?: number;
    total: number;
    status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'completed' | 'cancelled';
    expectedDeliveryDate?: Date;
    receivedAt?: Date;
    createdBy: UserId;
    approvedBy?: UserId;
    notes?: string;
}
export interface PurchaseOrderItem {
    productId: EntityId;
    supplierProductId?: EntityId;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
    receivedQuantity?: number;
}
export interface ReorderSuggestion extends BaseEntity {
    inventoryItemId: EntityId;
    currentStock: number;
    reorderPoint: number;
    suggestedQuantity: number;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    reason: string;
    supplierId?: EntityId;
    estimatedCost?: number;
    aiConfidence?: number;
}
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
//# sourceMappingURL=inventory.d.ts.map