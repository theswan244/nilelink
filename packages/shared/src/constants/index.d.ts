export declare const DEFAULT_PAGE_SIZE = 20;
export declare const MAX_PAGE_SIZE = 100;
export declare const DEFAULT_LOCALE = "en-US";
export declare const DEFAULT_TIMEZONE = "UTC";
export declare const DEFAULT_CURRENCY = "USD";
export declare const SUPPORTED_LOCALES: string[];
export declare const RTL_LOCALES: string[];
export declare const USER_ROLES: {
    readonly SUPER_ADMIN: "super_admin";
    readonly TENANT_ADMIN: "tenant_admin";
    readonly POS_OPERATOR: "pos_operator";
    readonly DELIVERY_DRIVER: "delivery_driver";
    readonly SUPPLIER_MANAGER: "supplier_manager";
    readonly MERCHANT_MANAGER: "merchant_manager";
    readonly CUSTOMER: "customer";
};
export declare const ORDER_STATUSES: {
    readonly PENDING: "pending";
    readonly CONFIRMED: "confirmed";
    readonly PREPARING: "preparing";
    readonly READY: "ready";
    readonly COMPLETED: "completed";
    readonly CANCELLED: "cancelled";
    readonly REFUNDED: "refunded";
};
export declare const DELIVERY_STATUSES: {
    readonly PENDING: "pending";
    readonly ASSIGNED: "assigned";
    readonly PICKED_UP: "picked_up";
    readonly IN_TRANSIT: "in_transit";
    readonly DELIVERED: "delivered";
    readonly FAILED: "failed";
    readonly CANCELLED: "cancelled";
};
export declare const PAYMENT_METHODS: {
    readonly CASH: "cash";
    readonly CARD: "card";
    readonly CRYPTO: "crypto";
    readonly WALLET: "wallet";
    readonly BANK_TRANSFER: "bank_transfer";
    readonly OTHER: "other";
};
//# sourceMappingURL=index.d.ts.map