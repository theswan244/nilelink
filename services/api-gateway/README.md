# API Gateway Service

The API Gateway is the single entry point for all client requests to the NileLink microservices architecture. It provides routing, authentication, rate limiting, and DDoS protection.

## Features

- 🔀 **Request Routing**: Routes requests to appropriate microservices
- 🔐 **Authentication**: JWT-based authentication for protected routes
- 🛡️ **Rate Limiting**: Multi-layer rate limiting with Redis-backed sliding window
- 🚫 **DDoS Protection**: User-agent filtering, bot detection, and suspicious pattern detection
- 📊 **Monitoring**: Built-in metrics and monitoring endpoints
- 🔒 **Security**: Helmet, CORS, input validation, and security headers
- 🌐 **Cloudflare Integration**: Ready for Cloudflare DDoS protection

## Architecture

```
┌─────────────┐
│   Clients   │
└─────┬───────┘
      │
      ▼
┌─────────────────────────────────────┐
│     Cloudflare (Optional)           │
│  - Edge Rate Limiting               │
│  - DDoS Protection                  │
│  - Bot Management                   │
└─────────────┬───────────────────────┘
              │
              ▼
┌──────────────────────────────────────┐
│        API Gateway                    │
│  ┌────────────────────────────────┐  │
│  │  DDoS Protection Layer         │  │
│  │  - User-Agent Filtering        │  │
│  │  - Bot Detection               │  │
│  │  - Suspicious Patterns         │  │
│  └────────────┬───────────────────┘  │
│               │                       │
│  ┌────────────▼───────────────────┐  │
│  │  Rate Limiting Layer           │  │
│  │  - Adaptive Rate Limiting      │  │
│  │  - Per-IP Rate Limiting        │  │
│  │  - Per-User Rate Limiting      │  │
│  │  - Per-Endpoint Rate Limiting  │  │
│  └────────────┬───────────────────┘  │
│               │                       │
│  ┌────────────▼───────────────────┐  │
│  │  Authentication Layer          │  │
│  │  - JWT Verification            │  │
│  │  - User Context                │  │
│  └────────────┬───────────────────┘  │
│               │                       │
│  ┌────────────▼───────────────────┐  │
│  │  Request Routing               │  │
│  │  - Service Discovery           │  │
│  │  - Proxy Middleware            │  │
│  └────────────────────────────────┘  │
└───────────────┬──────────────────────┘
                │
        ┌───────┴────────┐
        │                │
┌───────▼─────┐  ┌──────▼──────┐
│  Identity   │  │   Order     │  ...
│  Service    │  │   Service   │
└─────────────┘  └─────────────┘
```

## Installation

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
nano .env
```

## Configuration

### Environment Variables

See `.env.example` for all configuration options.

Key configurations:

- `PORT`: Gateway port (default: 4000)
- `REDIS_URL`: Redis connection for rate limiting
- `JWT_SECRET`: Secret for JWT verification
- Service URLs for all microservices

### Rate Limiting Configuration

Edit `src/config/rate-limit.config.ts` to customize:

- Rate limit tiers (free, premium, enterprise)
- Endpoint-specific limits
- Whitelisted IPs
- Blocked user agents

See [RATE_LIMITING.md](./RATE_LIMITING.md) for detailed configuration.

### Cloudflare Setup

For production deployment with Cloudflare DDoS protection, see [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md).

## Usage

### Development

```bash
# Start in development mode
pnpm dev

# The gateway will be available at http://localhost:4000
```

### Production

```bash
# Build
pnpm build

# Start production server
pnpm start
```

### Docker

```bash
# Build Docker image
docker build -t nilelink/api-gateway .

# Run container
docker run -p 4000:4000 \
  -e REDIS_URL=redis://redis:6379 \
  -e JWT_SECRET=your-secret \
  nilelink/api-gateway
```

## API Routes

### Public Routes

#### Health Check

```
GET /health
```

Returns gateway health status.

#### Authentication

```
POST /api/v1/auth/login      # Rate limited: 5 req/15min
POST /api/v1/auth/register   # Rate limited: 3 req/hour
POST /api/v1/auth/refresh
```

### Protected Routes

All protected routes require `Authorization: Bearer <token>` header.

#### Orders

```
GET    /api/v1/orders
POST   /api/v1/orders
GET    /api/v1/orders/:id
PATCH  /api/v1/orders/:id
DELETE /api/v1/orders/:id
```

#### Inventory

```
GET    /api/v1/inventory
POST   /api/v1/inventory
GET    /api/v1/inventory/search  # Rate limited: 100 req/min
GET    /api/v1/inventory/:id
PATCH  /api/v1/inventory/:id
DELETE /api/v1/inventory/:id
```

#### Payments

```
POST   /api/v1/payments         # Rate limited: 10 req/min
GET    /api/v1/payments/:id
GET    /api/v1/payments/history
```

#### Deliveries

```
GET    /api/v1/deliveries
POST   /api/v1/deliveries
GET    /api/v1/deliveries/:id
PATCH  /api/v1/deliveries/:id
```

#### AI Engine

```
POST   /api/v1/ai/forecast      # Rate limited: 100 req/min
POST   /api/v1/ai/pricing
POST   /api/v1/ai/fraud-detection
POST   /api/v1/ai/chat
```

### Admin Routes

Requires admin authentication.

#### Monitoring

```
GET  /admin/metrics/rate-limit
GET  /admin/metrics/ddos-protection
GET  /admin/metrics/all
POST /admin/metrics/reset
```

## Rate Limiting

### Overview

Multi-layer rate limiting strategy:

1. **Per-IP Rate Limiting**: 100 req/15min per IP
2. **Per-User Rate Limiting**: Based on tier (1000-20000 req/hour)
3. **Per-Endpoint Rate Limiting**: Custom limits per endpoint
4. **Adaptive Rate Limiting**: Detects and blocks unusual patterns

### Rate Limit Tiers

| Tier       | Requests/Hour | Requests/15min |
| ---------- | ------------- | -------------- |
| Free       | 1,000         | 100            |
| Premium    | 5,000         | 500            |
| Enterprise | 20,000        | 2,000          |

### Endpoint Limits

| Endpoint | Rate Limit | Window |
| -------- | ---------- | ------ |
| Login    | 5          | 15 min |
| Register | 3          | 1 hour |
| Payment  | 10         | 1 min  |
| Search   | 100        | 1 min  |

### Response Headers

Rate limit information is returned in response headers:

```
RateLimit-Limit: 100
RateLimit-Remaining: 95
RateLimit-Reset: 1640000000
```

### Rate Limit Exceeded Response

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests, please try again later."
  }
}
```

Status Code: `429 Too Many Requests`

## DDoS Protection

### Features

1. **User-Agent Filtering**
   - Blocks known bad bots
   - Blocks automated tools
   - Blocks security scanners

2. **Bot Detection**
   - Checks for missing browser headers
   - Identifies bot-like patterns
   - Adds delays for suspicious requests

3. **Suspicious Pattern Detection**
   - SQL injection attempts
   - XSS attacks
   - Path traversal
   - Command injection

4. **IP Reputation Check**
   - Tracks suspicious IPs
   - Blocks repeated offenders
   - Maintains blocked IP list

### Blocked Response

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Access denied"
  }
}
```

Status Code: `403 Forbidden`

## Monitoring

### Metrics Endpoints

#### Rate Limit Metrics

```bash
curl http://localhost:4000/admin/metrics/rate-limit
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

```bash
curl http://localhost:4000/admin/metrics/ddos-protection
```

Response:

```json
{
  "success": true,
  "data": {
    "blockedRequests": 156,
    "suspiciousRequests": 89,
    "blockedIPsCount": 23,
    "topBlockedIPs": ["1.2.3.4", "5.6.7.8"],
    "topBlockedUserAgents": [...]
  }
}
```

### Logging

Logs include:

- Rate limit violations
- Blocked requests
- Suspicious patterns
- Service routing
- Errors

Example log:

```
⚠️ Rate limit exceeded for IP: 1.2.3.4 on GET /api/v1/orders
🚫 Blocked request from 5.6.7.8 with User-Agent: BadBot/1.0
🚨 Suspicious pattern detected from 9.10.11.12 on POST /api/v1/inventory
```

## Testing

### Unit Tests

```bash
pnpm test
```

### Integration Tests

```bash
pnpm test:integration
```

### Load Testing

```bash
# Install k6
brew install k6  # macOS
# or
apt install k6   # Linux

# Run load test
k6 run tests/load-test.js
```

### Manual Rate Limit Testing

```bash
# Test IP rate limiting (should block after 100 requests)
for i in {1..110}; do
  curl http://localhost:4000/api/v1/orders
done

# Test login rate limiting (should block after 5 attempts)
for i in {1..6}; do
  curl -X POST http://localhost:4000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done
```

## Deployment

### Docker Compose

```yaml
services:
  api-gateway:
    build: ./services/api-gateway
    ports:
      - '4000:4000'
    environment:
      - NODE_ENV=production
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - redis
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis-data:/data
    restart: unless-stopped

volumes:
  redis-data:
```

### Kubernetes

See `k8s/api-gateway.yaml` for Kubernetes deployment configuration.

### Cloudflare

For production, deploy behind Cloudflare for additional DDoS protection:

1. Point your domain to Cloudflare
2. Enable Cloudflare proxy (orange cloud)
3. Configure rate limiting rules
4. Enable Bot Fight Mode
5. Configure WAF rules

See [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md) for detailed setup.

## Troubleshooting

### Rate Limiting Not Working

1. Check Redis connection:

```bash
redis-cli ping
```

2. Verify Redis URL in environment variables
3. Check Redis logs for errors
4. Ensure middleware order is correct in `index.ts`

### Legitimate Users Being Blocked

1. Check IP whitelist in `config/rate-limit.config.ts`
2. Review rate limit thresholds
3. Check DDoS protection metrics
4. Whitelist user's IP if necessary

### High Latency

1. Check Redis performance
2. Review rate limiting overhead
3. Consider caching strategies
4. Scale Redis if necessary

### Memory Issues

1. Monitor Redis memory usage
2. Check for key leaks
3. Review TTL settings
4. Consider Redis persistence settings

## Performance

### Benchmarks

Without rate limiting:

- Throughput: ~10,000 req/sec
- Latency: ~5ms (p99)

With rate limiting:

- Throughput: ~9,500 req/sec
- Latency: ~6ms (p99)
- Redis overhead: <1ms per request

### Optimization Tips

1. Use Redis clustering for high traffic
2. Enable Redis persistence for reliability
3. Configure appropriate TTLs
4. Monitor and tune rate limits
5. Use Cloudflare for edge caching

## Security

### Best Practices

1. **Always use HTTPS** in production
2. **Rotate JWT secrets** regularly
3. **Keep whitelist minimal** and audited
4. **Monitor blocked requests** for false positives
5. **Update blocked patterns** regularly
6. **Use strong Redis password**
7. **Enable Redis SSL/TLS** in production

### Security Headers

The gateway automatically adds security headers via Helmet:

- Content-Security-Policy
- X-Content-Type-Options
- X-Frame-Options
- Strict-Transport-Security

## Support

For issues or questions:

- GitHub Issues: https://github.com/nilelink/nilelink
- Documentation: See RATE_LIMITING.md and CLOUDFLARE_SETUP.md
- Email: support@nilelink.io

## License

Proprietary - NileLink
