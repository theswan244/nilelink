# NileLink Monorepo Docker Setup Guide

## Overview

This guide provides a memory-efficient Docker setup for the NileLink monorepo on resource-constrained machines (4 CPUs, ~6GB RAM).

### Key Principles

1. **Sequential Builds** - Never build multiple services in parallel
2. **Shared Package Caching** - Build shared packages ONCE, reuse for all services
3. **Infrastructure First** - Start Postgres + Redis before app services
4. **Development-First** - Optimize for dev workflow, not production speed
5. **Minimal Final Images** - Only production dependencies in final image

---

## Quick Start (Development Mode)

### Step 1: Start Infrastructure

```bash
# Start Postgres + Redis ONLY (lightweight, takes ~10 seconds)
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Verify they're healthy
docker-compose -f docker-compose.dev.yml ps
```

Expected output:
```
CONTAINER ID   NAMES                        STATUS
...            nilelink-postgres-dev        Up 5 seconds (healthy)
...            nilelink-redis-dev           Up 5 seconds (healthy)
```

### Step 2: Build ONE Service at a Time

Build services **sequentially** to avoid memory exhaustion:

```bash
# Build API Gateway first (main entry point)
docker-compose -f docker-compose.dev.yml build api-gateway

# Start it
docker-compose -f docker-compose.dev.yml run api-gateway

# Or as a service:
docker-compose -f docker-compose.dev.yml --profile services up api-gateway
```

### Step 3: Add More Services as Needed

```bash
# Build another service
docker-compose -f docker-compose.dev.yml build identity-service
docker-compose -f docker-compose.dev.yml run identity-service

# Continue with others one at a time
```

---

## Production Build (When Ready)

```bash
# This builds ALL services sequentially (safe on limited resources)
docker-compose -f docker-compose.yml up -d --build
```

**Note:** This takes time but won't crash due to memory exhaustion.

---

## Troubleshooting

### Issue: "Cannot find module 'express'" or similar

**Cause:** Node modules not in PATH  
**Solution:** Ensure Dockerfile uses WORKDIR /app so node_modules are found

### Issue: Build fails midway with "killed" or OOM

**Cause:** Multiple parallel builds exhausting RAM  
**Solution:** 
```bash
# Kill and clean up
docker-compose down -v

# Rebuild ONE service at a time
docker-compose build --no-parallel api-gateway
```

### Issue: "Cannot find tsconfig.json"

**Cause:** tsconfig.json not in Docker image  
**Solution:** Verify `COPY tsconfig.json ./` in Dockerfile

### Issue: "dotenv has no default export"

**Cause:** Wrong import syntax for CommonJS dotenv  
**Solution:** Use `import dotenv from 'dotenv'` (not `import * as dotenv`)

---

## File Structure Reference

```
project/
├── tsconfig.json              ← Root workspace config (REQUIRED in Docker)
├── package.json               ← Workspace root
├── pnpm-workspace.yaml        ← Workspace definition
├── Dockerfile.base            ← Base image with shared packages (template)
├── Dockerfile.service         ← Service template (reusable)
├── docker-compose.dev.yml     ← Development compose (use this!)
├── docker-compose.yml         ← Production compose
├── docker-compose.prod.yml    ← Production-optimized compose
│
├── packages/
│   ├── config/                ← Configuration (builds first)
│   ├── types/                 ← Type definitions (builds first)
│   ├── shared/                ← Shared utilities
│   ├── db/                    ← Database client
│   ├── ui/                    ← UI components
│   ├── offline/               ← Offline support
│   └── web3/                  ← Web3 integration
│
└── services/
    ├── api-gateway/
    ├── identity-service/
    ├── delivery-service/
    ├── event-bus/
    ├── inventory-service/
    ├── order-service/
    ├── payment-service/
    └── ai-engine/
```

---

## Build Order (Important!)

Shared packages MUST build in this order:

1. `@nilelink/types` - No dependencies
2. `@nilelink/config` - Depends on types
3. `@nilelink/shared` - Depends on types, config
4. `@nilelink/db` - Depends on config
5. `@nilelink/ui` - Depends on types, shared
6. `@nilelink/offline` - Depends on shared
7. `@nilelink/web3` - Depends on config

Services can build in any order AFTER shared packages.

---

## Docker Commands Reference

### View Logs

```bash
# View logs for a specific service
docker-compose logs api-gateway -f

# View last 50 lines
docker-compose logs --tail 50 identity-service
```

### Rebuild from Scratch

```bash
# Remove everything and rebuild
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml build --no-cache api-gateway
docker-compose -f docker-compose.dev.yml run api-gateway
```

### Enter a Running Container

```bash
docker exec -it nilelink-api-gateway-dev sh
# Inside: ls -la dist/  (verify build output)
```

### Check Resource Usage

```bash
docker stats
# Watch CPU, memory, network usage in real-time
```

---

## Environment Variables

Create `.env` in project root:

```bash
NODE_ENV=development
LOG_LEVEL=debug

# Database
POSTGRES_USER=nilelink
POSTGRES_PASSWORD=nilelink_dev
POSTGRES_DB=nilelink
POSTGRES_PORT=5432

# Redis
REDIS_PORT=6379

# Services
API_GATEWAY_PORT=4000
IDENTITY_SERVICE_PORT=4001
EVENT_BUS_PORT=4002
INVENTORY_SERVICE_PORT=4003
ORDER_SERVICE_PORT=4004
DELIVERY_SERVICE_PORT=4007
PAYMENT_SERVICE_PORT=4006
AI_ENGINE_PORT=4008
```

---

## Development Workflow

### Local Development (No Docker)

```bash
# Install dependencies
pnpm install

# Build shared packages
pnpm --filter './packages/*' build

# Run a service locally
cd services/api-gateway
pnpm dev

# Or from root:
pnpm --filter '@nilelink/api-gateway' dev
```

### Docker Development (One Service at a Time)

```bash
# Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Build and run one service
docker-compose -f docker-compose.dev.yml build api-gateway
docker-compose -f docker-compose.dev.yml run api-gateway
```

---

## Production Considerations (Deferred)

For production, you'll want:

- [ ] Multi-stage builds with dependency pruning
- [ ] Health checks on all services
- [ ] Resource limits (memory, CPU)
- [ ] Init process (dumb-init or tini)
- [ ] Graceful shutdown
- [ ] Log aggregation
- [ ] Service mesh (optional)

These are documented separately.

---

## Testing Your Setup

### Verify API Gateway is Running

```bash
curl http://localhost:4000/health
# Expected: 200 OK
```

### Verify Database Connection

```bash
docker exec nilelink-postgres-dev psql -U nilelink -d nilelink -c "SELECT NOW();"
```

### Verify Redis Connection

```bash
docker exec nilelink-redis-dev redis-cli ping
# Expected: PONG
```

---

## Cleanup

```bash
# Stop all containers
docker-compose -f docker-compose.dev.yml down

# Remove volumes (data loss!)
docker-compose -f docker-compose.dev.yml down -v

# Remove build cache
docker builder prune

# Remove all unused Docker resources
docker system prune -a
```

---

## Notes for Windows + WSL2

- WSL2 has memory limits - set them in `.wslconfig`
- Docker Desktop may need CPU/Memory tuning in settings
- Use `--no-parallel` flag to enforce sequential builds
- Monitor `docker stats` during builds

---

## Next Steps

1. Update service Dockerfiles to use `Dockerfile.service` template
2. Test building ONE service end-to-end
3. Verify health checks pass
4. Add more services incrementally
5. Load test with realistic traffic
6. Profile memory usage
7. Optimize package sizes if needed
