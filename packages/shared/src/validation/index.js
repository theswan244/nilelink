"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidEmail = isValidEmail;
exports.isValidPhone = isValidPhone;
exports.isValidUrl = isValidUrl;
exports.sanitizeString = sanitizeString;
exports.validateRequired = validateRequired;
exports.validateLength = validateLength;
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
function isValidPhone(phone) {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    }
    catch {
        return false;
    }
}
function sanitizeString(input) {
    return input.trim().replace(/[<>]/g, '');
}
function validateRequired(value, fieldName) {
    if (value === null || value === undefined || value === '') {
        throw new Error(`${fieldName} is required`);
    }
    return value;
}
function validateLength(value, min, max, fieldName) {
    if (value.length < min) {
        throw new Error(`${fieldName} must be at least ${min} characters`);
    }
    if (value.length > max) {
        throw new Error(`${fieldName} must be at most ${max} characters`);
    }
    return value;
}
//# sourceMappingURL=index.js.map