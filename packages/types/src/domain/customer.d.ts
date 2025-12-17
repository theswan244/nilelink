import type { BaseEntity, EntityId, UserId, Address } from './index';
export interface Customer extends BaseEntity {
    userId: UserId;
    email: string;
    phone?: string;
    name: string;
    avatar?: string;
    preferences: CustomerPreferences;
    trustScore: number;
    walletId?: EntityId;
    loyalty: LoyaltyInfo;
    status: 'active' | 'inactive' | 'suspended';
    metadata?: CustomerMetadata;
}
export interface CustomerPreferences {
    language: string;
    currency: string;
    dietaryRestrictions?: string[];
    favoriteCategories?: string[];
    notificationSettings: NotificationSettings;
    privacySettings: PrivacySettings;
}
export interface NotificationSettings {
    push: boolean;
    email: boolean;
    sms: boolean;
    orderUpdates: boolean;
    promotions: boolean;
    creatorContent: boolean;
}
export interface PrivacySettings {
    profileVisibility: 'public' | 'friends' | 'private';
    orderHistoryVisible: boolean;
    locationSharing: boolean;
}
export interface LoyaltyInfo {
    points: number;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
    lifetimeValue: number;
    streak: number;
    badges: Badge[];
}
export interface Badge {
    id: string;
    name: string;
    icon: string;
    earnedAt: Date;
}
export interface CustomerMetadata {
    signupSource?: string;
    referralCode?: string;
    verified: boolean;
    verificationMethod?: 'email' | 'phone' | 'wallet';
    lastActiveAt?: Date;
}
export interface Content extends BaseEntity {
    creatorId: UserId;
    type: ContentType;
    title?: string;
    description?: string;
    media: Media[];
    location?: Address;
    businessId?: EntityId;
    products?: TaggedProduct[];
    engagement: EngagementMetrics;
    visibility: 'public' | 'friends' | 'private';
    status: 'draft' | 'published' | 'archived' | 'deleted';
    metadata?: ContentMetadata;
}
export type ContentType = 'short_video' | 'long_video' | 'photo' | 'story' | 'post' | 'live';
export interface Media {
    id: string;
    type: 'image' | 'video' | 'audio';
    url: string;
    thumbnail?: string;
    duration?: number;
    size?: number;
    mimeType: string;
}
export interface TaggedProduct {
    productId: EntityId;
    businessId: EntityId;
    position?: {
        x: number;
        y: number;
    };
    price?: number;
    orderLink?: string;
}
export interface EngagementMetrics {
    likes: number;
    comments: number;
    shares: number;
    saves: number;
    views: number;
    watchTime?: number;
    orderConversions: number;
    revenue?: number;
}
export interface ContentMetadata {
    hashtags?: string[];
    mentions?: UserId[];
    location?: string;
    music?: string;
    effects?: string[];
    filters?: string[];
    duetOriginalId?: EntityId;
    remixOriginalId?: EntityId;
}
export interface Creator extends BaseEntity {
    userId: UserId;
    profile: CreatorProfile;
    stats: CreatorStats;
    earnings: CreatorEarnings;
    verification: VerificationStatus;
    status: 'active' | 'inactive' | 'suspended';
}
export interface CreatorProfile {
    bio?: string;
    categories: string[];
    website?: string;
    socialLinks?: Record<string, string>;
    coverImage?: string;
}
export interface CreatorStats {
    followers: number;
    following: number;
    totalContent: number;
    totalViews: number;
    totalLikes: number;
    engagementRate: number;
    averageWatchTime: number;
}
export interface CreatorEarnings {
    totalEarnings: number;
    viewsRevenue: number;
    adsRevenue: number;
    affiliateRevenue: number;
    brandDeals: number;
    subscriptions?: number;
    pendingPayout: number;
    currency: string;
}
export interface VerificationStatus {
    verified: boolean;
    type?: 'creator' | 'business' | 'celebrity';
    verifiedAt?: Date;
    badge?: string;
}
export interface Follow extends BaseEntity {
    followerId: UserId;
    followingId: UserId;
    status: 'active' | 'muted' | 'blocked';
    notifications: boolean;
}
export interface Interaction extends BaseEntity {
    userId: UserId;
    contentId: EntityId;
    type: InteractionType;
    metadata?: Record<string, unknown>;
}
export type InteractionType = 'like' | 'comment' | 'share' | 'save' | 'duet' | 'remix';
export interface Comment extends BaseEntity {
    contentId: EntityId;
    userId: UserId;
    text: string;
    parentId?: EntityId;
    likes: number;
    replies: number;
    status: 'active' | 'deleted' | 'hidden';
}
export interface CustomerOrder extends BaseEntity {
    customerId: UserId;
    businessId: EntityId;
    branchId: EntityId;
    type: 'delivery' | 'pickup' | 'dine_in';
    items: OrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee?: number;
    discount: number;
    tip?: number;
    total: number;
    payment: OrderPayment;
    status: OrderStatus;
    deliveryId?: EntityId;
    contentId?: EntityId;
    scheduledFor?: Date;
    metadata?: OrderMetadata;
}
export interface OrderItem {
    productId: EntityId;
    name: string;
    quantity: number;
    unitPrice: number;
    modifiers?: OrderItemModifier[];
    notes?: string;
    total: number;
}
export interface OrderItemModifier {
    id: string;
    name: string;
    price: number;
}
export interface OrderPayment {
    method: 'cash' | 'card' | 'wallet' | 'crypto';
    amount: number;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    processedAt?: Date;
}
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'in_transit' | 'delivered' | 'completed' | 'cancelled' | 'refunded';
export interface OrderMetadata {
    source: 'content' | 'map' | 'search' | 'profile' | 'reorder';
    promoCode?: string;
    loyaltyPointsUsed?: number;
    specialInstructions?: string;
}
export interface Wallet extends BaseEntity {
    customerId: UserId;
    balance: number;
    currency: string;
    transactions: WalletTransaction[];
    paymentMethods: PaymentMethod[];
}
export interface WalletTransaction extends BaseEntity {
    walletId: EntityId;
    type: 'deposit' | 'withdrawal' | 'payment' | 'refund' | 'reward' | 'tip';
    amount: number;
    referenceId?: EntityId;
    description: string;
    status: 'pending' | 'completed' | 'failed';
}
export interface PaymentMethod {
    id: string;
    type: 'card' | 'bank_account' | 'crypto_wallet';
    last4?: string;
    brand?: string;
    expiryDate?: string;
    isDefault: boolean;
}
export interface Discovery extends BaseEntity {
    customerId?: UserId;
    type: 'nearby' | 'trending' | 'recommended' | 'following' | 'saved';
    businesses: Business[];
    content: Content[];
    filters?: DiscoveryFilters;
    location?: Address;
}
export interface Business {
    id: EntityId;
    name: string;
    type: 'restaurant' | 'cafe' | 'supermarket' | 'bakery' | 'store';
    address: Address;
    rating: number;
    reviewCount: number;
    imageUrl?: string;
    isOpen: boolean;
    distance?: number;
    deliveryAvailable: boolean;
    pickupAvailable: boolean;
}
export interface DiscoveryFilters {
    category?: string[];
    priceRange?: [number, number];
    rating?: number;
    distance?: number;
    openNow?: boolean;
    deliveryAvailable?: boolean;
}
export interface Feed extends BaseEntity {
    customerId: UserId;
    type: 'for_you' | 'following' | 'trending' | 'local';
    content: Content[];
    algorithm: string;
    lastUpdated: Date;
}
export interface Recommendation {
    customerId?: UserId;
    type: 'business' | 'content' | 'product' | 'creator';
    items: RecommendationItem[];
    reason: string;
    confidence: number;
}
export interface RecommendationItem {
    id: EntityId;
    type: 'business' | 'content' | 'product' | 'creator';
    score: number;
    metadata?: Record<string, unknown>;
}
//# sourceMappingURL=customer.d.ts.map