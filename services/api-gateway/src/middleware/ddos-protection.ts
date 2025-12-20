import type { Request, Response, NextFunction } from 'express';

import {
  blockedUserAgents,
  suspiciousUserAgents,
  whitelistedIPs,
} from '../config/rate-limit.config';

export interface DDoSProtectionMetrics {
  blockedRequests: number;
  suspiciousRequests: number;
  blockedIPs: Set<string>;
  blockedUserAgents: Map<string, number>;
}

const metrics: DDoSProtectionMetrics = {
  blockedRequests: 0,
  suspiciousRequests: 0,
  blockedIPs: new Set(),
  blockedUserAgents: new Map(),
};

export function getProtectionMetrics(): DDoSProtectionMetrics {
  return {
    ...metrics,
    blockedIPs: new Set(metrics.blockedIPs),
    blockedUserAgents: new Map(metrics.blockedUserAgents),
  };
}

export function resetProtectionMetrics(): void {
  metrics.blockedRequests = 0;
  metrics.suspiciousRequests = 0;
  metrics.blockedIPs.clear();
  metrics.blockedUserAgents.clear();
}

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

function isWhitelisted(ip: string): boolean {
  return whitelistedIPs.includes(ip);
}

function isUserAgentBlocked(userAgent: string): boolean {
  if (!userAgent) {
    return true;
  }

  return blockedUserAgents.some((pattern) => pattern.test(userAgent));
}

function isUserAgentSuspicious(userAgent: string): boolean {
  if (!userAgent) {
    return true;
  }

  return suspiciousUserAgents.some((pattern) => pattern.test(userAgent));
}

export function userAgentFilter(req: Request, res: Response, next: NextFunction): void {
  const userAgent = req.headers['user-agent'] || '';
  const clientIP = getClientIP(req);

  // Skip whitelisted IPs
  if (isWhitelisted(clientIP)) {
    return next();
  }

  // Block known bad user agents
  if (isUserAgentBlocked(userAgent)) {
    metrics.blockedRequests++;
    metrics.blockedUserAgents.set(userAgent, (metrics.blockedUserAgents.get(userAgent) || 0) + 1);

    console.warn(`🚫 Blocked request from ${clientIP} with User-Agent: ${userAgent}`);

    res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Access denied',
      },
    });
    return;
  }

  // Flag suspicious user agents
  if (isUserAgentSuspicious(userAgent)) {
    metrics.suspiciousRequests++;
    console.warn(`⚠️ Suspicious request from ${clientIP} with User-Agent: ${userAgent}`);
    // Don't block, but log for monitoring
  }

  next();
}

export function botDetection(req: Request, res: Response, next: NextFunction): void {
  const userAgent = req.headers['user-agent'] || '';
  const clientIP = getClientIP(req);

  // Skip whitelisted IPs
  if (isWhitelisted(clientIP)) {
    return next();
  }

  // Check for common bot patterns in the request
  const isBotLike =
    !userAgent ||
    !req.headers['accept'] ||
    !req.headers['accept-language'] ||
    req.headers['accept'] === '*/*';

  if (isBotLike) {
    metrics.suspiciousRequests++;
    console.warn(`🤖 Possible bot detected from ${clientIP}`);

    // Add a small delay for suspicious requests
    setTimeout(() => next(), 500);
    return;
  }

  next();
}

export function suspiciousPatternDetection(req: Request, res: Response, next: NextFunction): void {
  const clientIP = getClientIP(req);

  // Skip whitelisted IPs
  if (isWhitelisted(clientIP)) {
    return next();
  }

  const suspiciousPatterns = [
    // SQL Injection
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    // XSS
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    // Path Traversal
    /\.\.[/\\]/,
    // Command Injection
    /[;|&`$]/,
  ];

  const url = req.url;
  const body = JSON.stringify(req.body);
  const query = JSON.stringify(req.query);

  const hasSuspiciousPattern = suspiciousPatterns.some(
    (pattern) => pattern.test(url) || pattern.test(body) || pattern.test(query)
  );

  if (hasSuspiciousPattern) {
    metrics.suspiciousRequests++;
    metrics.blockedIPs.add(clientIP);

    console.error(`🚨 Suspicious pattern detected from ${clientIP} on ${req.method} ${req.path}`);

    res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Suspicious request pattern detected',
      },
    });
    return;
  }

  next();
}

export function ipReputationCheck(req: Request, res: Response, next: NextFunction): void {
  const clientIP = getClientIP(req);

  // Skip whitelisted IPs
  if (isWhitelisted(clientIP)) {
    return next();
  }

  // Check if IP has been flagged as suspicious
  if (metrics.blockedIPs.has(clientIP)) {
    const count = metrics.blockedUserAgents.get(clientIP) || 0;

    if (count > 10) {
      console.warn(`🚫 Blocked request from known malicious IP: ${clientIP}`);

      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied',
        },
      });
      return;
    }
  }

  next();
}

// Monitoring endpoint to get protection metrics
export function getMetricsHandler(req: Request, res: Response): void {
  const metricsData = getProtectionMetrics();

  res.json({
    success: true,
    data: {
      blockedRequests: metricsData.blockedRequests,
      suspiciousRequests: metricsData.suspiciousRequests,
      blockedIPsCount: metricsData.blockedIPs.size,
      blockedUserAgentsCount: metricsData.blockedUserAgents.size,
      topBlockedIPs: Array.from(metricsData.blockedIPs).slice(0, 10),
      topBlockedUserAgents: Array.from(metricsData.blockedUserAgents.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([ua, count]) => ({ userAgent: ua, count })),
    },
  });
}
