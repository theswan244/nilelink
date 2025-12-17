"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefaultContractEventListener = exports.Web3ContractEventListener = void 0;
exports.createContractEventListener = createContractEventListener;
const config_1 = require("@nilelink/config");
class Web3ContractEventListener {
    async subscribe() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Contract event subscription not yet implemented');
    }
    async unsubscribe() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Contract event unsubscription not yet implemented');
    }
    async getEvents() {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        throw new Error('Get contract events not yet implemented');
    }
}
exports.Web3ContractEventListener = Web3ContractEventListener;
class DefaultContractEventListener {
    async subscribe() {
        throw new Error('Web3 is not enabled');
    }
    async unsubscribe() {
        throw new Error('Web3 is not enabled');
    }
    async getEvents() {
        throw new Error('Web3 is not enabled');
    }
}
exports.DefaultContractEventListener = DefaultContractEventListener;
function createContractEventListener() {
    return config_1.config.web3.enabled
        ? new Web3ContractEventListener()
        : new DefaultContractEventListener();
}
//# sourceMappingURL=index.js.map