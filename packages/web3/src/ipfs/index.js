"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefaultIPFSProvider = exports.Web3IPFSProvider = void 0;
exports.createIPFSProvider = createIPFSProvider;
const config_1 = require("@nilelink/config");
class Web3IPFSProvider {
    async upload(data, mimeType) {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        // Implementation would use IPFS client (ipfs-http-client, etc.)
        throw new Error('IPFS upload not yet implemented');
    }
    async get(cid) {
        if (!config_1.config.web3.enabled) {
            throw new Error('Web3 is not enabled');
        }
        // Implementation placeholder
        throw new Error('IPFS get not yet implemented');
    }
    getUrl(cid) {
        return `${config_1.config.web3.ipfsGatewayUrl}${cid}`;
    }
}
exports.Web3IPFSProvider = Web3IPFSProvider;
class DefaultIPFSProvider {
    async upload() {
        throw new Error('Web3 is not enabled');
    }
    async get() {
        throw new Error('Web3 is not enabled');
    }
    getUrl() {
        throw new Error('Web3 is not enabled');
    }
}
exports.DefaultIPFSProvider = DefaultIPFSProvider;
function createIPFSProvider() {
    return config_1.config.web3.enabled ? new Web3IPFSProvider() : new DefaultIPFSProvider();
}
//# sourceMappingURL=index.js.map