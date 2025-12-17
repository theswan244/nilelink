"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv = __importStar(require("dotenv"));
dotenv.config();
function getEnv(key, defaultValue) {
    const value = process.env[key];
    if (!value && !defaultValue) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value || defaultValue;
}
function getEnvNumber(key, defaultValue) {
    const value = process.env[key];
    if (!value && defaultValue !== undefined) {
        return defaultValue;
    }
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return parseInt(value, 10);
}
function getEnvBoolean(key, defaultValue = false) {
    const value = process.env[key];
    if (value === undefined) {
        return defaultValue;
    }
    return value === 'true' || value === '1';
}
exports.config = {
    env: getEnv('NODE_ENV', 'development'),
    port: getEnvNumber('PORT', 3000),
    database: {
        url: getEnv('POSTGRES_URL', 'postgresql://nilelink:nilelink_dev@localhost:5432/nilelink'),
        host: getEnv('POSTGRES_HOST', 'localhost'),
        port: getEnvNumber('POSTGRES_PORT', 5432),
        user: getEnv('POSTGRES_USER', 'nilelink'),
        password: getEnv('POSTGRES_PASSWORD', 'nilelink_dev'),
        database: getEnv('POSTGRES_DB', 'nilelink'),
        ssl: getEnvBoolean('POSTGRES_SSL', false),
        poolSize: getEnvNumber('POSTGRES_POOL_SIZE', 10),
    },
    redis: {
        url: getEnv('REDIS_URL', 'redis://localhost:6379'),
        host: getEnv('REDIS_HOST', 'localhost'),
        port: getEnvNumber('REDIS_PORT', 6379),
        password: getEnv('REDIS_PASSWORD'),
        ttl: getEnvNumber('REDIS_TTL', 3600),
    },
    jwt: {
        secret: getEnv('JWT_SECRET', 'change-me-in-production'),
        expiresIn: getEnv('JWT_EXPIRES_IN', '7d'),
        refreshExpiresIn: getEnv('JWT_REFRESH_EXPIRES_IN', '30d'),
    },
    encryption: {
        key: getEnv('ENCRYPTION_KEY', 'change-me-in-production-32-chars'),
        algorithm: 'aes-256-gcm',
    },
    web3: {
        rpcUrl: getEnv('WEB3_RPC_URL'),
        chainId: getEnvNumber('WEB3_CHAIN_ID'),
        ipfsGatewayUrl: getEnv('IPFS_GATEWAY_URL', 'https://ipfs.io/ipfs/'),
        enabled: getEnvBoolean('WEB3_ENABLED', false),
    },
    cors: {
        origin: getEnv('CORS_ORIGIN', 'http://localhost:3000').split(','),
        credentials: true,
    },
    logging: {
        level: getEnv('LOG_LEVEL', 'info'),
        format: getEnv('LOG_FORMAT', 'json') || 'json',
    },
    audit: {
        enabled: getEnvBoolean('AUDIT_ENABLED', true),
        retentionDays: getEnvNumber('AUDIT_RETENTION_DAYS', 90),
    },
};
exports.default = exports.config;
//# sourceMappingURL=index.js.map