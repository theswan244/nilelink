# NileLink Quick Start Guide

## 🚀 Development Mode (Local)

### One-Command Startup

```bash
# Terminal 1: Infrastructure + Services
docker-compose -f docker-compose.dev.yml --profile infra --profile services up

# Terminal 2: All Apps (auto-reload)
pnpm dev
```

**Access Points:**
- **API Gateway**: http://localhost:4000
- **Landing**: http://localhost:3000
- **POS**: http://localhost:3001
- **Customer**: http://localhost:3002
- **Delivery**: http://localhost:3003
- **Inventory**: http://localhost:3004
- **Owner**: http://localhost:3005
- **Supplier**: http://localhost:3006

---

## 🌐 Production Mode (Domain-Based)

### Deploy to nilelink.app

**Complete guide:** [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md)

**Quick deploy:**
```bash
# Setup
cp .env.production.example .env.production
# Edit .env.production with your secrets

# Deploy
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Verify
curl -I https://nilelink.app
curl -I https://api.nilelink.app/health
```

**Access Points:**
- **Main**: https://nilelink.app
- **API**: https://api.nilelink.app
- **POS**: https://pos.nilelink.app
- **Customer**: https://customer.nilelink.app
- **Delivery**: https://delivery.nilelink.app
- **Inventory**: https://inventory.nilelink.app
- **Owner**: https://owner.nilelink.app
- **Supplier**: https://supplier.nilelink.app

---

## 📋 Docker Commands Cheat Sheet (Dev)

```bash
# Start infrastructure only
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Start all services
docker-compose -f docker-compose.dev.yml --profile services up -d

# Start infrastructure + services
docker-compose -f docker-compose.dev.yml --profile infra --profile services up -d

# Stop all
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f api-gateway

# Check service status
docker-compose -f docker-compose.dev.yml ps

# Restart a service
docker-compose -f docker-compose.dev.yml restart identity-service

# Build a service
docker-compose -f docker-compose.dev.yml build api-gateway

# Remove everything
docker-compose -f docker-compose.dev.yml down -v
```

---

## 🧪 API Testing

```bash
# Health Check
curl http://localhost:4000/health

# Login (Create Token)
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Create Order (With Token)
curl -X POST http://localhost:4000/api/v1/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"items":[...],"total":100}'

# Check Inventory
curl http://localhost:4000/api/v1/inventory \
  -H "Authorization: Bearer YOUR_TOKEN"

# Process Payment
curl -X POST http://localhost:4000/api/v1/payments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderId":"123","amount":100,"method":"card"}'
```

---

## 🔍 Troubleshooting Quick Fixes

```bash
# Service not healthy?
docker-compose logs api-gateway | tail -50

# Port already in use?
lsof -i :4000  # Find what's using port
kill -9 <PID>  # Kill the process

# Database connection error?
docker-compose exec postgres psql -U nilelink -d nilelink

# Clear everything and start fresh
docker-compose down -v && \
docker-compose --profile infra --profile services up

# Check if Codespaces ports are forwarded
echo $CODESPACE_NAME  # If empty, not in Codespaces
```

---

## 📊 Service Architecture Quick View

```
4000: API Gateway (main entry point)
  ├─ 4001: Identity Service (authentication)
  ├─ 4004: Order Service (orders)
  ├─ 4005: Inventory Service (products)
  ├─ 4006: Payment Service (payments)
  ├─ 4007: Delivery Service (shipping)
  └─ 4008: AI Engine (analytics)

Frontend Apps:
  ├─ 3000: POS System
  ├─ 3001: Customer Portal
  ├─ 3002: Delivery App
  ├─ 3004: Inventory Dashboard
  ├─ 3005: Owner Portal
  └─ 3002: Supplier Portal

Infrastructure:
  ├─ 5432: PostgreSQL
  └─ 6379: Redis
```

---

## 🌐 Environment Variables

Key variables to configure:

```env
# Development
NEXT_PUBLIC_API_URL=http://localhost:4000
NODE_ENV=development
LOG_LEVEL=debug

# Production  
NEXT_PUBLIC_API_URL=https://api.nilelink.app
NODE_ENV=production
LOG_LEVEL=info

# Database
POSTGRES_URL=postgresql://nilelink:password@postgres:5432/nilelink
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=your-secret-key-here
ENCRYPTION_KEY=your-32-char-encryption-key

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,...
```

Copy to `.env` from `.env.example`:
```bash
cp .env.example .env
```

---

## 🧹 Cleanup Commands

```bash
# Stop all containers (keep volumes)
docker-compose down

# Stop and remove all volumes (fresh start)
docker-compose down -v

# Remove images too
docker-compose down -v --rmi all

# Clean entire project
pnpm clean && docker-compose down -v
```

---

## 📈 Monitoring

```bash
# Real-time logs
docker-compose logs -f

# Specific service logs
docker-compose logs -f api-gateway

# Last 100 lines
docker-compose logs --tail 100 api-gateway

# Follow with timestamps
docker-compose logs -f --timestamps api-gateway

# Search logs
docker-compose logs api-gateway | grep error
```

---

## 🔐 Security Checklist

- ✅ Environment variables in `.env` (not in git)
- ✅ JWT secrets changed from defaults
- ✅ Database password set in production
- ✅ Redis password configured
- ✅ CORS origin whitelist configured
- ✅ HTTPS enabled in production
- ✅ Rate limiting configured
- ✅ Audit logging enabled

---

## 🚨 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| **Port 4000 already in use** | `lsof -i :4000 && kill -9 <PID>` |
| **Database connection failed** | Check POSTGRES_URL in .env |
| **Health check failing** | Check service logs: `docker logs <service>` |
| **CORS errors in frontend** | Verify NEXT_PUBLIC_API_URL and CORS_ORIGIN |
| **Services won't start** | `docker-compose down -v && docker-compose up` |
| **Out of disk space** | `docker system prune -a` |

---

## 📚 Documentation Links

- [Full Implementation Summary](./IMPLEMENTATION_COMPLETE.md)
- [Subdomain Routing Guide](./docs/SUBDOMAIN_ROUTING.md)
- [Production Deployment](./PRODUCTION_DEPLOYMENT_GUIDE.md)
- [Docker Guide](./DOCKER_GUIDE.md)
- [Architecture Docs](./docs/ARCHITECTURE.md)

---

## 💡 Pro Tips

1. **Use profiles to run only what you need**
   ```bash
   docker-compose --profile infra up  # Only DB and Redis
   ```

2. **Rebuild after code changes**
   ```bash
   docker-compose build api-gateway && docker-compose up
   ```

3. **Check health of all services**
   ```bash
   for port in 4000 4001 4004 4005 4006 4007 4008; do
     echo "Port $port:"; curl -s http://localhost:$port/health | jq .
   done
   ```

4. **Keep terminal output clean**
   ```bash
   # Run in background
   docker-compose up -d
   
   # Then just check logs when needed
   docker-compose logs -f api-gateway
   ```

5. **Development hot reload**
   ```bash
   # Services auto-restart on code changes
   docker-compose watch  # Requires Docker Compose v2.20+
   ```

---

**Last Updated**: December 17, 2025  
**Status**: ✅ Complete & Tested
