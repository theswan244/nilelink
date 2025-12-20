# NileLink Frontend Subdomain Routing Guide

## Overview

NileLink supports subdomain-based routing for frontend applications, allowing each app to be accessed via a dedicated subdomain while maintaining a single API gateway.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DNS / Load Balancer                       │
│                   (*.nilelink.app)                           │
└────────────┬────────────────────────────────────────────────┘
             │
    ┌────────┴────────────────────────────────────────┐
    │                    Nginx/Reverse Proxy           │
    │          (Routes based on subdomain)            │
    └───┬──────────┬──────────┬──────────┬────────────┘
        │          │          │          │
        ▼          ▼          ▼          ▼
    ┌───────┐ ┌─────────┐ ┌────────┐ ┌────────┐
    │  API  │ │   POS   │ │Customer│ │Delivery│
    │  :4000│ │  :3000  │ │ :3001  │ │ :3002  │
    └───────┘ └─────────┘ └────────┘ └────────┘
        │
        ▼
    ┌──────────────────────────────────────┐
    │       Internal Service Network       │
    │  (identity, order, inventory, etc)  │
    └──────────────────────────────────────┘
```

## Subdomains

| Subdomain | App | Purpose | Port (Dev) |
|-----------|-----|---------|-----------|
| api.nilelink.app | API Gateway | Central API routing | 4000 |
| pos.nilelink.app | POS | Point of Sale system | 3000 |
| customer.nilelink.app | Customer | Customer portal | 3001 |
| delivery.nilelink.app | Delivery | Delivery management | 3002 |
| inventory.nilelink.app | Inventory | Inventory management | 3004 |
| owner.nilelink.app | Owner | Owner dashboard | 3005 |
| supplier.nilelink.app | Supplier | Supplier portal | 3002 |

## Development Setup

### Local Machine Setup

1. **Add to /etc/hosts** (macOS/Linux) or `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1 nilelink.app
127.0.0.1 api.nilelink.app
127.0.0.1 pos.nilelink.app
127.0.0.1 customer.nilelink.app
127.0.0.1 delivery.nilelink.app
127.0.0.1 inventory.nilelink.app
127.0.0.1 owner.nilelink.app
127.0.0.1 supplier.nilelink.app
```

2. **Start services**:

```bash
# Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up

# Start backend services
docker-compose -f docker-compose.dev.yml --profile services up

# Start frontend apps (in separate terminals)
pnpm dev:pos
pnpm dev:customer
pnpm dev:delivery
# ... etc
```

### Codespaces Setup

In Codespaces, port forwarding is automatic. Update your `.env`:

```env
NEXT_PUBLIC_API_URL=https://<github-user>-<workspace>-4000.githubpreview.dev
```

## Frontend Configuration

### Next.js Config

All frontend apps have been updated with CORS support:

```javascript
// next.config.js
const nextConfig = {
  // ... other config
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: process.env.CORS_ORIGIN || '*',
          },
        ],
      },
    ];
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://api.nilelink.app:4000',
  },
};
```

### API Client Setup

Use the enhanced API client with subdomain support:

```typescript
// apps/pos/src/services/api-subdomain.ts
import { apiClient, getAPIBaseURL } from './api-subdomain';

// Automatically uses correct subdomain
const orders = await apiClient.get('/api/v1/orders');
```

## API Gateway Routing

The API Gateway routes traffic based on path prefixes:

```
/api/v1/auth       → Identity Service (4001)
/api/v1/orders     → Order Service (4004)
/api/v1/inventory  → Inventory Service (4005)
/api/v1/payments   → Payment Service (4006)
/api/v1/deliveries → Delivery Service (4007)
/api/v1/ai         → AI Engine (4008)
```

## Production Deployment

### Nginx Configuration (Example)

```nginx
upstream api_gateway {
    server api-gateway:4000;
}

upstream pos_app {
    server pos-app:3000;
}

upstream customer_app {
    server customer-app:3001;
}

# API subdomain
server {
    server_name api.nilelink.app;
    location / {
        proxy_pass http://api_gateway;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# POS subdomain
server {
    server_name pos.nilelink.app;
    location / {
        proxy_pass http://pos_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# Customer subdomain
server {
    server_name customer.nilelink.app;
    location / {
        proxy_pass http://customer_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Environment Variables for Production

```env
# Production API URL
NEXT_PUBLIC_API_URL=https://api.nilelink.app

# CORS origins
CORS_ORIGIN=https://pos.nilelink.app,https://customer.nilelink.app,https://delivery.nilelink.app,https://inventory.nilelink.app,https://owner.nilelink.app,https://supplier.nilelink.app
```

## Troubleshooting

### CORS Issues

If you see CORS errors:

1. **Check API Gateway** has correct CORS configuration in `services/api-gateway/src/index.ts`
2. **Verify environment variable** `CORS_ORIGIN` is set correctly
3. **Check Frontend** is sending requests to the correct API URL

### Subdomain Not Resolving

1. **Verify DNS** records point to load balancer
2. **Check hosts file** (for local development)
3. **Verify Nginx** routing configuration

### Health Checks Failing

```bash
# Check service health
curl http://api.nilelink.app:4000/health
curl http://pos.nilelink.app:3000/api/health

# Check service logs
docker logs nilelink-api-gateway-dev
docker logs nilelink-pos-app
```

## Performance Optimization

1. **Connection Pooling**: API Gateway pools connections to backend services
2. **Caching**: Redis caches frequently accessed data
3. **Compression**: Enable gzip in Nginx/API Gateway
4. **CDN**: Serve static assets from CDN for frontend apps

## Security

1. **HTTPS**: Use SSL/TLS in production (managed by reverse proxy)
2. **Rate Limiting**: API Gateway enforces rate limits per IP
3. **Authentication**: JWT tokens validated at gateway and services
4. **CORS**: Strictly limited to nilelink.app subdomains

## Related Documentation

- [Docker Setup](./DOCKER_SETUP_GUIDE.md)
- [Backend Services](./BACKEND_SERVICES_COMPLETE.md)
- [Production Deployment](./PRODUCTION_DEPLOYMENT_GUIDE.md)
