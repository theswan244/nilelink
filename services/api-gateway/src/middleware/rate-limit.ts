import { config } from '@nilelink/config';
import type { Request, Response, NextFunction } from 'express';
import rateLimit, { type RateLimitRequestHandler } from 'express-rate-limit';
import Redis from 'ioredis';
import RedisStore from 'rate-limit-redis';

import { rateLimitTiers, endpointRateLimits, whitelistedIPs } from '../config/rate-limit.config';

// Initialize Redis client for rate limiting
const redisClient = new Redis(config.redis.url, {
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  enableOfflineQueue: false,
});

redisClient.on('connect', () => {
  console.log('✅ Rate Limit Redis client connected');
});

redisClient.on('error', (err) => {
  console.error('❌ Rate Limit Redis error:', err);
});

// Helper to get client IP
function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'] as string;
  const realIP = req.headers['x-real-ip'] as string;

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  return req.ip || req.socket.remoteAddress || 'unknown';
}

// Helper to check if IP is whitelisted
function isWhitelisted(req: Request): boolean {
  const clientIP = getClientIP(req);
  return whitelistedIPs.includes(clientIP);
}

// Helper to get user tier from request
function getUserTier(req: Request): string {
  const user = (req as any).user;

  if (!user) {
    return 'free';
  }

  // Check user role or subscription tier
  const role = user.role?.toLowerCase();

  if (role === 'enterprise' || user.tier === 'enterprise') {
    return 'enterprise';
  }

  if (role === 'premium' || user.tier === 'premium') {
    return 'premium';
  }

  return 'free';
}

// Standard error handler for rate limit exceeded
const rateLimitHandler = (req: Request, res: Response): void => {
  const clientIP = getClientIP(req);
  console.warn(`⚠️ Rate limit exceeded for IP: ${clientIP} on ${req.method} ${req.path}`);

  res.status(429).json({
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later.',
    },
  });
};

// Skip function for whitelisted IPs
const skipWhitelisted = (req: Request): boolean => {
  return isWhitelisted(req);
};

// 1. Per-IP Rate Limiting (Sliding Window)
export const ipRateLimiter: RateLimitRequestHandler = rateLimit({
  store: new RedisStore({
    // @ts-expect-error - RedisStore types don't match ioredis client perfectly
    client: redisClient,
    prefix: 'rate-limit:ip:',
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes per IP
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: 'Too many requests from this IP, please try again later.',
  handler: rateLimitHandler,
  skip: skipWhitelisted,
  keyGenerator: (req: Request): string => {
    return getClientIP(req);
  },
});

// 2. Per-User Rate Limiting (Authenticated users)
export const userRateLimiter: RateLimitRequestHandler = rateLimit({
  store: new RedisStore({
    // @ts-expect-error - RedisStore types don't match ioredis client perfectly
    client: redisClient,
    prefix: 'rate-limit:user:',
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: (req: Request): number => {
    const tier = getUserTier(req);
    return rateLimitTiers[tier].requestsPerHour;
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Rate limit exceeded for your account tier, please try again later.',
  handler: rateLimitHandler,
  skip: (req: Request): boolean => {
    // Skip if no user (will be handled by IP rate limiter)
    const user = (req as any).user;
    return !user || isWhitelisted(req);
  },
  keyGenerator: (req: Request): string => {
    const user = (req as any).user;
    return user?.userId || getClientIP(req);
  },
});

// 3. Per-Endpoint Rate Limiting Factory
export function createEndpointRateLimiter(endpoint: string): RateLimitRequestHandler {
  const limits = endpointRateLimits[endpoint] || endpointRateLimits.default;

  return rateLimit({
    store: new RedisStore({
      // @ts-expect-error - RedisStore types don't match ioredis client perfectly
      client: redisClient,
      prefix: `rate-limit:endpoint:${endpoint}:`,
    }),
    windowMs: limits.windowMs,
    max: limits.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: limits.message || 'Too many requests to this endpoint, please try again later.',
    handler: rateLimitHandler,
    skip: skipWhitelisted,
    keyGenerator: (req: Request): string => {
      const user = (req as any).user;
      // Use user ID if authenticated, otherwise use IP
      return user?.userId || getClientIP(req);
    },
  });
}

// Pre-configured endpoint limiters
export const paymentRateLimiter = createEndpointRateLimiter('payment');
export const searchRateLimiter = createEndpointRateLimiter('search');
export const loginRateLimiter = createEndpointRateLimiter('login');
export const registerRateLimiter = createEndpointRateLimiter('register');

// 4. Adaptive Rate Limiting (detects and responds to unusual patterns)
interface RequestPattern {
  count: number;
  lastReset: number;
  blocked: boolean;
}

const requestPatterns = new Map<string, RequestPattern>();

export function adaptiveRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const clientIP = getClientIP(req);

  if (isWhitelisted(req)) {
    return next();
  }

  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute window

  let pattern = requestPatterns.get(clientIP);

  if (!pattern || now - pattern.lastReset > windowMs) {
    pattern = { count: 0, lastReset: now, blocked: false };
    requestPatterns.set(clientIP, pattern);
  }

  pattern.count++;

  // Detect unusual spike (more than 50 requests per minute)
  if (pattern.count > 50) {
    if (!pattern.blocked) {
      console.warn(`🚨 Unusual request spike detected from ${clientIP}: ${pattern.count} req/min`);
      pattern.blocked = true;
    }

    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Unusual request pattern detected. Please try again later.',
      },
    });
    return;
  }

  next();
}

// 5. Rate Limit Monitoring
export interface RateLimitMetrics {
  totalRequests: number;
  rateLimitedRequests: number;
  uniqueIPs: number;
  uniqueUsers: number;
}

const metrics: RateLimitMetrics = {
  totalRequests: 0,
  rateLimitedRequests: 0,
  uniqueIPs: 0,
  uniqueUsers: 0,
};

export function trackRequest(_req: Request): void {
  metrics.totalRequests++;
}

export function trackRateLimitHit(_req: Request): void {
  metrics.rateLimitedRequests++;
}

export function getRateLimitMetrics(): RateLimitMetrics {
  return { ...metrics };
}

export function resetRateLimitMetrics(): void {
  metrics.totalRequests = 0;
  metrics.rateLimitedRequests = 0;
  metrics.uniqueIPs = 0;
  metrics.uniqueUsers = 0;
}

// Middleware to track all requests
export function requestTracker(req: Request, res: Response, next: NextFunction): void {
  trackRequest(req);
  next();
}

// Graceful shutdown
export async function closeRateLimitRedis(): Promise<void> {
  await redisClient.quit();
  console.log('✅ Rate Limit Redis client closed');
}
