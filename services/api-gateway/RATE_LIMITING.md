# Rate Limiting & DDoS Protection

This document describes the rate limiting and DDoS protection implementation in the API Gateway.

## Overview

The API Gateway implements comprehensive rate limiting and DDoS protection to ensure API resilience and prevent abuse.

## Features

### 1. Per-IP Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Algorithm**: Sliding window (Redis-backed)
- **Scope**: All API endpoints
- **Purpose**: Prevent single IP from overwhelming the system

### 2. Per-User Rate Limiting

Different limits based on user tier:

| Tier       | Requests per Hour | Requests per 15 Minutes |
| ---------- | ----------------- | ----------------------- |
| Free       | 1,000             | 100                     |
| Premium    | 5,000             | 500                     |
| Enterprise | 20,000            | 2,000                   |

### 3. Per-Endpoint Rate Limiting

Stricter limits on sensitive endpoints:

| Endpoint | Rate Limit   | Window     |
| -------- | ------------ | ---------- |
| Login    | 5 attempts   | 15 minutes |
| Register | 3 attempts   | 1 hour     |
| Payment  | 10 requests  | 1 minute   |
| Search   | 100 requests | 1 minute   |

### 4. DDoS Protection Features

#### User-Agent Filtering

Blocks known malicious user agents:

- Bots and crawlers
- Automated tools (curl, wget without proper headers)
- Known security scanners (nmap, nikto, sqlmap)

#### Bot Detection

Identifies and throttles bot-like behavior:

- Missing standard browser headers
- Incomplete header sets
- Generic or suspicious user agents

#### Suspicious Pattern Detection

Blocks requests with malicious patterns:

- SQL injection attempts
- XSS attacks
- Path traversal attempts
- Command injection attempts

#### IP Reputation Check

Tracks and blocks IPs with suspicious behavior:

- Multiple blocked requests
- Repeated malicious patterns
- Unusual request spikes

### 5. Adaptive Rate Limiting

Automatically detects and responds to unusual patterns:

- Monitors request rates per IP
- Detects unusual spikes (>50 req/min)
- Temporarily blocks suspicious IPs
- Self-adjusting thresholds

### 6. Whitelisting

Trusted IPs can bypass rate limiting:

```typescript
// In rate-limit.config.ts
export const whitelistedIPs: string[] = [
  '127.0.0.1',
  '::1',
  // Add trusted IPs here
];
```

## API Responses

### Rate Limit Headers

All responses include rate limit information:

```
RateLimit-Limit: 100
RateLimit-Remaining: 95
RateLimit-Reset: 1640000000
```

### 429 Too Many Requests

When rate limit is exceeded:

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests, please try again later."
  }
}
```

### 403 Forbidden

When blocked by DDoS protection:

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Access denied"
  }
}
```

## Monitoring

### Metrics Endpoints

#### Rate Limit Metrics

```
GET /admin/metrics/rate-limit
```

Response:

```json
{
  "success": true,
  "data": {
    "totalRequests": 15234,
    "rateLimitedRequests": 42,
    "uniqueIPs": 523,
    "uniqueUsers": 142
  }
}
```

#### DDoS Protection Metrics

```
GET /admin/metrics/ddos-protection
```

Response:

```json
{
  "success": true,
  "data": {
    "blockedRequests": 156,
    "suspiciousRequests": 89,
    "blockedIPsCount": 23,
    "blockedUserAgentsCount": 45,
    "topBlockedIPs": ["1.2.3.4", "5.6.7.8"],
    "topBlockedUserAgents": [
      {
        "userAgent": "bot/1.0",
        "count": 45
      }
    ]
  }
}
```

#### Combined Metrics

```
GET /admin/metrics/all
```

### Reset Metrics (Admin Only)

```
POST /admin/metrics/reset
Authorization: Bearer <token>
```

## Configuration

### Rate Limit Tiers

Customize in `config/rate-limit.config.ts`:

```typescript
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
  // ...
};
```

### Endpoint Limits

Customize in `config/rate-limit.config.ts`:

```typescript
export const endpointRateLimits: Record<string, EndpointRateLimit> = {
  payment: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 10,
    message: 'Too many payment requests, please try again later.',
  },
  // ...
};
```

### Blocked User Agents

Add patterns in `config/rate-limit.config.ts`:

```typescript
export const blockedUserAgents: RegExp[] = [
  /bot/i,
  /crawler/i,
  // ...
];
```

## Redis Configuration

Rate limiting requires Redis. Configure in environment variables:

```env
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=optional-password
```

## Production Deployment

### Cloudflare Integration (Recommended)

For production, integrate with Cloudflare for additional DDoS protection:

1. **Enable Cloudflare Proxy** (orange cloud) for your domain
2. **Configure Rate Limiting Rules** in Cloudflare dashboard
3. **Enable Bot Fight Mode** or Super Bot Fight Mode
4. **Configure WAF Rules** for additional security
5. **Set up DDoS alerts** in Cloudflare

### Rate Limiting at Edge

Cloudflare can handle rate limiting at the edge:

- Reduces load on origin servers
- Faster response to clients
- Geographic distribution
- Better DDoS protection

### Monitoring & Alerts

Set up monitoring for:

- Rate limit hit rates
- Blocked request counts
- Suspicious pattern detections
- Redis connection status
- Unusual traffic spikes

### Best Practices

1. **Regular Review**: Review blocked IPs and user agents regularly
2. **Whitelist Management**: Keep whitelist up to date
3. **Metrics Analysis**: Analyze metrics to tune thresholds
4. **Alert Configuration**: Set up alerts for unusual patterns
5. **Load Testing**: Test rate limits under load
6. **Documentation**: Document any custom configurations

## Troubleshooting

### Legitimate Users Being Blocked

1. Check if IP is in whitelist
2. Review user tier assignment
3. Check for unusual request patterns
4. Verify user-agent is standard

### Rate Limiting Not Working

1. Verify Redis connection
2. Check Redis logs for errors
3. Verify environment variables
4. Check middleware order in index.ts

### High Redis Memory Usage

1. Review TTL settings
2. Check for key leaks
3. Monitor Redis memory metrics
4. Consider Redis persistence settings

## Testing

### Manual Testing

Test rate limiting:

```bash
# Test IP rate limiting
for i in {1..110}; do
  curl http://localhost:4000/api/v1/orders
done

# Should return 429 after 100 requests
```

Test login rate limiting:

```bash
# Test login rate limiting
for i in {1..6}; do
  curl -X POST http://localhost:4000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done

# Should return 429 after 5 attempts
```

### Automated Testing

See `src/tests/rate-limit.test.ts` for automated tests.

## Performance Impact

- **Minimal overhead**: Redis lookups are fast (< 1ms)
- **Distributed**: Works across multiple API Gateway instances
- **Scalable**: Redis can handle millions of requests/sec
- **Memory efficient**: Sliding window uses fixed memory per key

## Security Considerations

1. **Rate Limit Bypass**: Ensure no routes bypass rate limiting
2. **Header Spoofing**: Use trusted proxy headers carefully
3. **Whitelist Security**: Protect whitelist from unauthorized changes
4. **Monitoring Access**: Secure monitoring endpoints
5. **Redis Security**: Use password and secure connection

## Future Enhancements

- [ ] Machine learning-based anomaly detection
- [ ] Geographic-based rate limiting
- [ ] Device fingerprinting
- [ ] Real-time threat intelligence integration
- [ ] Advanced bot detection (CAPTCHA integration)
- [ ] Cost-based rate limiting (by endpoint cost)
- [ ] Custom rate limits per API key
