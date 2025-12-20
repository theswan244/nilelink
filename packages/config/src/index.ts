import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  env: string;
  port: number;
  database: DatabaseConfig;
  redis: RedisConfig;
  jwt: JWTConfig;
  encryption: EncryptionConfig;
  web3: Web3Config;
  cors: CORSConfig;
  logging: LoggingConfig;
  audit: AuditConfig;
}

export interface DatabaseConfig {
  url: string;
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl?: boolean;
  poolSize?: number;
}

export interface RedisConfig {
  url: string;
  host: string;
  port: number;
  password?: string;
  ttl?: number;
}

export interface JWTConfig {
  secret: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

export interface EncryptionConfig {
  key: string;
  algorithm: string;
}

export interface Web3Config {
  rpcUrl?: string;
  chainId?: number;
  ipfsGatewayUrl: string;
  enabled: boolean;
}

export interface CORSConfig {
  origin: string[];
  credentials: boolean;
}

export interface LoggingConfig {
  level: string;
  format: 'json' | 'text';
}

export interface AuditConfig {
  enabled: boolean;
  retentionDays: number;
}

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (!value && !defaultValue) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value || defaultValue!;
}

function getEnvNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (!value && defaultValue !== undefined) {
    return defaultValue;
  }
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return parseInt(value, 10);
}

function getEnvBoolean(key: string, defaultValue = false): boolean {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  return value === 'true' || value === '1';
}

function getOptionalEnv(key: string): string | undefined {
  const value = process.env[key];
  if (!value) return undefined;
  return value;
}

function getOptionalEnvNumber(key: string): number | undefined {
  const value = process.env[key];
  if (!value) return undefined;
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

const web3Enabled = getEnvBoolean('WEB3_ENABLED', false);

export const config: AppConfig = {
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
    password: getOptionalEnv('REDIS_PASSWORD'),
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
    rpcUrl: web3Enabled ? getEnv('WEB3_RPC_URL') : getOptionalEnv('WEB3_RPC_URL'),
    chainId: web3Enabled ? getEnvNumber('WEB3_CHAIN_ID') : getOptionalEnvNumber('WEB3_CHAIN_ID'),
    ipfsGatewayUrl: getEnv('IPFS_GATEWAY_URL', 'https://ipfs.io/ipfs/'),
    enabled: web3Enabled,
  },
  cors: {
    origin: getEnv('CORS_ORIGIN', 'http://localhost:3000').split(','),
    credentials: true,
  },
  logging: {
    level: getEnv('LOG_LEVEL', 'info'),
    format: (getEnv('LOG_FORMAT', 'json') as 'json' | 'text') || 'json',
  },
  audit: {
    enabled: getEnvBoolean('AUDIT_ENABLED', true),
    retentionDays: getEnvNumber('AUDIT_RETENTION_DAYS', 90),
  },
};

export default config;
