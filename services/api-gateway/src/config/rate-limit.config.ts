export interface RateLimitTier {
  name: string;
  requestsPerHour: number;
  requestsPer15Minutes: number;
}

export const rateLimitTiers: Record<string, RateLimitTier> = {
  free: {
    name: 'Free',
    requestsPerHour: 1000,
    requestsPer15Minutes: 100,
  },
  premium: {
    name: 'Premium',
    requestsPerHour: 5000,
    requestsPer15Minutes: 500,
  },
  enterprise: {
    name: 'Enterprise',
    requestsPerHour: 20000,
    requestsPer15Minutes: 2000,
  },
};

export interface EndpointRateLimit {
  windowMs: number;
  max: number;
  message?: string;
}

export const endpointRateLimits: Record<string, EndpointRateLimit> = {
  payment: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 10,
    message: 'Too many payment requests, please try again later.',
  },
  search: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100,
    message: 'Too many search requests, please try again later.',
  },
  login: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: 'Too many login attempts, please try again later.',
  },
  register: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,
    message: 'Too many registration attempts, please try again later.',
  },
  default: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests, please try again later.',
  },
};

export const whitelistedIPs: string[] = [
  '127.0.0.1',
  '::1',
  // Add trusted IPs here
];

export const blockedUserAgents: RegExp[] = [
  /bot/i,
  /crawler/i,
  /spider/i,
  /scraper/i,
  /curl/i,
  /wget/i,
  /python-requests/i,
  /java\//i,
  /go-http-client/i,
  /masscan/i,
  /nmap/i,
  /nikto/i,
  /sqlmap/i,
];

export const suspiciousUserAgents: RegExp[] = [
  /^$/,
  /^mozilla$/i,
  /^opera$/i,
  /windows 95/i,
  /windows 98/i,
  /win16/i,
];
