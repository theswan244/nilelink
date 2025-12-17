"use strict";
// Application constants
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_METHODS = exports.DELIVERY_STATUSES = exports.ORDER_STATUSES = exports.USER_ROLES = exports.RTL_LOCALES = exports.SUPPORTED_LOCALES = exports.DEFAULT_CURRENCY = exports.DEFAULT_TIMEZONE = exports.DEFAULT_LOCALE = exports.MAX_PAGE_SIZE = exports.DEFAULT_PAGE_SIZE = void 0;
exports.DEFAULT_PAGE_SIZE = 20;
exports.MAX_PAGE_SIZE = 100;
exports.DEFAULT_LOCALE = 'en-US';
exports.DEFAULT_TIMEZONE = 'UTC';
exports.DEFAULT_CURRENCY = 'USD';
exports.SUPPORTED_LOCALES = ['en-US', 'ar-SA', 'ar-EG'];
exports.RTL_LOCALES = ['ar-SA', 'ar-EG'];
exports.USER_ROLES = {
    SUPER_ADMIN: 'super_admin',
    TENANT_ADMIN: 'tenant_admin',
    POS_OPERATOR: 'pos_operator',
    DELIVERY_DRIVER: 'delivery_driver',
    SUPPLIER_MANAGER: 'supplier_manager',
    MERCHANT_MANAGER: 'merchant_manager',
    CUSTOMER: 'customer',
};
exports.ORDER_STATUSES = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PREPARING: 'preparing',
    READY: 'ready',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
};
exports.DELIVERY_STATUSES = {
    PENDING: 'pending',
    ASSIGNED: 'assigned',
    PICKED_UP: 'picked_up',
    IN_TRANSIT: 'in_transit',
    DELIVERED: 'delivered',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
};
exports.PAYMENT_METHODS = {
    CASH: 'cash',
    CARD: 'card',
    CRYPTO: 'crypto',
    WALLET: 'wallet',
    BANK_TRANSFER: 'bank_transfer',
    OTHER: 'other',
};
//# sourceMappingURL=index.js.map