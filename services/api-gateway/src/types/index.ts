import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
    tenantId: string;
    permissions: string[];
    tier?: string;
  };
  authToken?: string;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
}

export interface ServiceEndpoint {
  name: string;
  url: string;
  healthCheck: string;
}

export interface ProxyConfig {
  target: string;
  changeOrigin: boolean;
  pathRewrite?: Record<string, string>;
  timeout?: number;
}
