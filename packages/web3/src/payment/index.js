"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefaultPaymentProvider = exports.Web3PaymentProvider = void 0;
exports.createPaymentProvider = createPaymentProvider;
const config_1 = require("@nilelink/config");
class Web3PaymentProvider {
    async createPayment() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Crypto payment creation not yet implemented');
    }
    async verifyPayment() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Payment verification not yet implemented');
    }
    async getPaymentStatus() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Get payment status not yet implemented');
    }
}
exports.Web3PaymentProvider = Web3PaymentProvider;
class DefaultPaymentProvider {
    async createPayment() {
        throw new Error('Web3 is not enabled');
    }
    async verifyPayment() {
        throw new Error('Web3 is not enabled');
    }
    async getPaymentStatus() {
        throw new Error('Web3 is not enabled');
    }
}
exports.DefaultPaymentProvider = DefaultPaymentProvider;
function createPaymentProvider() {
    return config_1.config.web3.enabled ? new Web3PaymentProvider() : new DefaultPaymentProvider();
}
//# sourceMappingURL=index.js.map