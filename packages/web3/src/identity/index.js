"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefaultIdentityProvider = exports.Web3IdentityProvider = void 0;
exports.createIdentityProvider = createIdentityProvider;
const config_1 = require("@nilelink/config");
class Web3IdentityProvider {
    async verifyWallet(address, signature, message) {
        if (!config_1.config.web3.enabled) {
            return false;
        }
        // Implementation would use ethers.js, web3.js, or similar
        // This is a placeholder for the actual implementation
        throw new Error('Web3 identity verification not yet implemented');
    }
    async linkWallet(userId, walletAddress) {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        // Implementation placeholder
        throw new Error('Wallet linking not yet implemented');
    }
    async unlinkWallet(userId, walletAddress) {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        // Implementation placeholder
        throw new Error('Wallet unlinking not yet implemented');
    }
    async getWalletIdentity(userId) {
        if (!config_1.config.web3.enabled) {
            return null;
        }
        // Implementation placeholder
        throw new Error('Get wallet identity not yet implemented');
    }
}
exports.Web3IdentityProvider = Web3IdentityProvider;
// Default implementation (no-op when Web3 is disabled)
class DefaultIdentityProvider {
    async verifyWallet() {
        return false;
    }
    async linkWallet() {
        throw new Error('Web3 is not enabled');
    }
    async unlinkWallet() {
        throw new Error('Web3 is not enabled');
    }
    async getWalletIdentity() {
        return null;
    }
}
exports.DefaultIdentityProvider = DefaultIdentityProvider;
function createIdentityProvider() {
    return config_1.config.web3.enabled
        ? new Web3IdentityProvider()
        : new DefaultIdentityProvider();
}
//# sourceMappingURL=index.js.map