"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateId = generateId;
exports.isValidId = isValidId;
exports.isValidTenantId = isValidTenantId;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.sleep = sleep;
exports.retry = retry;
exports.debounce = debounce;
exports.throttle = throttle;
function generateId() {
    // In production, use a proper ID generator (UUID, nanoid, etc.)
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
function isValidId(id) {
    return typeof id === 'string' && id.length > 0;
}
function isValidTenantId(tenantId) {
    return typeof tenantId === 'string' && tenantId.length > 0;
}
function formatCurrency(amount, currency = 'USD', locale = 'en-US') {
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
    }).format(amount);
}
function formatDate(date, locale = 'en-US') {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(d);
}
function formatDateTime(date, locale = 'en-US') {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d);
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
function retry(fn, maxRetries = 3, delay = 1000) {
    return fn().catch((error) => {
        if (maxRetries <= 0) {
            throw error;
        }
        return sleep(delay).then(() => retry(fn, maxRetries - 1, delay * 2));
    });
}
function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}
function throttle(fn, limit) {
    let inThrottle;
    return (...args) => {
        if (!inThrottle) {
            fn(...args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}
//# sourceMappingURL=index.js.map