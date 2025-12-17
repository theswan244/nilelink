import type { BaseEntity, EntityId, UserId, Address } from './index';
export interface DeliveryOrder extends BaseEntity {
    orderId: EntityId;
    customerId: EntityId;
    businessId: EntityId;
    branchId: EntityId;
    driverId?: UserId;
    pickupAddress: Address;
    deliveryAddress: Address;
    status: DeliveryStatus;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    estimatedTime?: Date;
    actualTime?: Date;
    trackingNumber: string;
    route?: Route;
    proofOfDelivery?: ProofOfDelivery;
    payment: DeliveryPayment;
    metadata?: DeliveryMetadata;
}
export type DeliveryStatus = 'pending' | 'assigned' | 'accepted' | 'picked_up' | 'in_transit' | 'arrived' | 'delivered' | 'failed' | 'cancelled';
export interface Route {
    waypoints: Waypoint[];
    distance: number;
    duration: number;
    polyline?: string;
    optimized: boolean;
    calculatedAt: Date;
}
export interface Waypoint {
    address: Address;
    type: 'pickup' | 'delivery';
    orderId?: EntityId;
    estimatedArrival: Date;
    actualArrival?: Date;
}
export interface ProofOfDelivery {
    deliveredAt: Date;
    deliveredBy: UserId;
    recipientName?: string;
    signature?: string;
    photos?: string[];
    notes?: string;
    gpsLocation?: {
        lat: number;
        lng: number;
        accuracy: number;
    };
}
export interface DeliveryPayment {
    method: 'cash' | 'card' | 'wallet' | 'prepaid';
    amount: number;
    tip?: number;
    collected: boolean;
    collectedAt?: Date;
}
export interface DeliveryMetadata {
    specialInstructions?: string;
    contactPhone?: string;
    buildingCode?: string;
    floor?: string;
    apartment?: string;
    landmarks?: string;
}
export interface Driver extends BaseEntity {
    userId: UserId;
    vehicle: Vehicle;
    status: DriverStatus;
    location?: DriverLocation;
    performance: DriverPerformance;
    wallet: DriverWallet;
    currentDeliveryId?: EntityId;
    availability: Availability;
}
export type DriverStatus = 'offline' | 'online' | 'busy' | 'on_break' | 'unavailable';
export interface Vehicle {
    type: 'motorcycle' | 'car' | 'bicycle' | 'van' | 'truck';
    make?: string;
    model?: string;
    licensePlate: string;
    capacity?: number;
    insurance?: VehicleInsurance;
}
export interface VehicleInsurance {
    provider: string;
    policyNumber: string;
    expiresAt: Date;
}
export interface DriverLocation {
    lat: number;
    lng: number;
    accuracy: number;
    heading?: number;
    speed?: number;
    timestamp: Date;
}
export interface DriverPerformance {
    totalDeliveries: number;
    onTimeRate: number;
    rating: number;
    cancellationRate: number;
    averageDeliveryTime: number;
    completionRate: number;
}
export interface DriverWallet extends BaseEntity {
    driverId: UserId;
    balance: number;
    currency: string;
    pendingPayouts: PendingPayout[];
    transactionHistory: WalletTransaction[];
}
export interface PendingPayout {
    id: string;
    amount: number;
    deliveryIds: EntityId[];
    status: 'pending' | 'processing' | 'completed' | 'failed';
    scheduledAt: Date;
    processedAt?: Date;
}
export interface WalletTransaction {
    id: string;
    type: 'earnings' | 'payout' | 'tip' | 'bonus' | 'penalty';
    amount: number;
    deliveryId?: EntityId;
    timestamp: Date;
    status: 'pending' | 'completed' | 'failed';
    reference?: string;
}
export interface Availability {
    schedule: AvailabilitySchedule[];
    currentStatus: 'available' | 'unavailable' | 'on_break';
    nextAvailable?: Date;
}
export interface AvailabilitySchedule {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    enabled: boolean;
}
export interface Dispatch extends BaseEntity {
    deliveryId: EntityId;
    driverId: UserId;
    method: 'auto' | 'manual';
    algorithm?: string;
    score?: number;
    status: 'pending' | 'sent' | 'accepted' | 'rejected' | 'expired';
    sentAt: Date;
    acceptedAt?: Date;
    rejectedAt?: Date;
    expiresAt: Date;
    metadata?: DispatchMetadata;
}
export interface DispatchMetadata {
    reason?: string;
    alternativeDrivers?: UserId[];
    retryCount?: number;
}
export interface DeliveryAnalytics {
    driverId?: UserId;
    businessId?: EntityId;
    period: {
        start: Date;
        end: Date;
    };
    metrics: {
        totalDeliveries: number;
        completedDeliveries: number;
        cancelledDeliveries: number;
        averageDeliveryTime: number;
        onTimeRate: number;
        totalEarnings: number;
        totalDistance: number;
    };
    trends: {
        deliveries: TrendData[];
        earnings: TrendData[];
        performance: TrendData[];
    };
}
export interface TrendData {
    date: Date;
    value: number;
}
export interface Fleet extends BaseEntity {
    businessId: EntityId;
    name: string;
    drivers: UserId[];
    vehicles: Vehicle[];
    performance: FleetPerformance;
    settings: FleetSettings;
}
export interface FleetPerformance {
    totalDeliveries: number;
    averageDeliveryTime: number;
    onTimeRate: number;
    utilizationRate: number;
    costPerDelivery: number;
}
export interface FleetSettings {
    autoDispatch: boolean;
    fairnessAlgorithm: 'round_robin' | 'performance_based' | 'proximity' | 'hybrid';
    maxDeliveryRadius: number;
    maxConcurrentDeliveries: number;
    breakRules: BreakRules;
}
export interface BreakRules {
    maxHoursBeforeBreak: number;
    breakDuration: number;
    mandatoryBreaks: boolean;
}
//# sourceMappingURL=delivery.d.ts.map