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
export declare const config: AppConfig;
export default config;
//# sourceMappingURL=index.d.ts.map