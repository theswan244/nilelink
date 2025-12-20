# Quick Reference Guide

**Quick links for common tasks**

---

## 📚 Read These First

| Situation | Read | Duration |
|-----------|------|----------|
| Want to try it now | [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md) | 15 min |
| Want to understand | [ARCHITECTURE_FUTURE.md](./ARCHITECTURE_FUTURE.md) | 15 min |
| Want to develop | [DEVELOPMENT.md](./DEVELOPMENT.md) | 10 min |
| Want everything | [START_HERE.md](./START_HERE.md) | 5 min |
| Want all docs | [INDEX.md](./INDEX.md) | Browse |

---

## ⚡ Quick Commands

```bash
# Start everything
docker-compose -f docker-compose.dev.yml --profile infra --profile services up -d

# Install deps
pnpm install

# Run dev servers
pnpm dev

# View logs
docker-compose logs -f [service]

# Stop everything
docker-compose down

# Reset database
docker-compose -f docker-compose.dev.yml --profile infra down -v
docker-compose -f docker-compose.dev.yml --profile infra up -d
```

---

## 🔑 Key Configuration Files

| File | Purpose | Edit? |
|------|---------|-------|
| `.env.codespaces` | Current config | ❌ Use as-is |
| `.env.production.example` | Future template | ✅ Use for VPS |
| `docker-compose.dev.yml` | Development | ❌ Use as-is |
| `docker-compose.prod.yml` | Future production | ❌ For VPS only |

---

## 🌐 Access Points (Current)

**Local** (http):
```
POS:          http://localhost:3000
Customer:     http://localhost:3001
Delivery:     http://localhost:3002
Inventory:    http://localhost:3003
Owner:        http://localhost:3004
Supplier:     http://localhost:3005
Landing:      http://localhost:3006
API:          http://localhost:4000
```

**Public** (https via Cloudflare - after redirect setup):
```
POS:          https://pos.nilelink.app
Customer:     https://customer.nilelink.app
Delivery:     https://delivery.nilelink.app
Inventory:    https://inventory.nilelink.app
Owner:        https://owner.nilelink.app
Supplier:     https://supplier.nilelink.app
Landing:      https://nilelink.app
API:          https://api.nilelink.app
```

---

## 📁 Important Directories

```
apps/          Frontend applications (Next.js)
services/      Backend microservices (Node.js)
packages/      Shared code and utilities
docs/          Technical documentation
.archived/     VPS deployment files (restore when ready)
infrastructure/ Config files (Nginx, database, etc)
```

---

## 🐳 Docker Commands

```bash
# Start services
docker-compose -f docker-compose.dev.yml --profile infra up -d

# List running containers
docker-compose ps

# View logs
docker-compose logs -f [service]
docker-compose logs api-gateway

# Restart service
docker-compose restart [service]

# Stop everything
docker-compose down

# Remove everything including volumes
docker-compose down -v

# Build images
docker-compose build

# Run bash in container
docker-compose exec [service] bash
```

---

## 📦 pnpm Commands

```bash
# Install all dependencies
pnpm install

# Run development servers
pnpm dev

# Run specific app
pnpm --filter '@nilelink/pos' dev

# Build everything
pnpm build

# Type check
pnpm type-check

# Lint code
pnpm lint

# Format code
pnpm format
```

---

## 🔐 Environment Variables

### Key Variables
```bash
# Database
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# API URLs
NEXT_PUBLIC_API_URL=https://api.nilelink.app
API_GATEWAY_INTERNAL_URL=http://api-gateway:4000

# Secrets (change for production!)
JWT_SECRET=codespaces-dev-jwt-secret-change-in-production
ENCRYPTION_KEY=codespaces-dev-encryption-key-change-in-production
```

### Changing Environment
```bash
# Use custom env
source .env.local && pnpm dev

# Override single variable
DB_HOST=my-db pnpm dev
```

---

## 🔧 Troubleshooting

**Services won't start?**
```bash
docker-compose ps
docker-compose logs [service]
```

**API connection errors?**
```bash
curl http://localhost:4000/health
```

**Database issues?**
```bash
docker exec nilelink-postgres psql -U postgres -c "\l"
```

**Need clean restart?**
```bash
docker-compose down -v
docker-compose build
docker-compose up -d
```

---

## 🚀 Production (When Ready)

**Step 1: Restore files**
```bash
cp .archived/PRODUCTION_SETUP.md.archive PRODUCTION_SETUP.md
```

**Step 2: Read guide**
```bash
cat PRODUCTION_SETUP.md
```

**Step 3: Follow steps**
- Setup VPS
- Configure Cloudflare DNS
- Deploy with docker-compose.prod.yml

---

## 📊 Status

| Component | Status |
|-----------|--------|
| Frontend Apps | ✅ Running |
| Backend Services | ✅ Running |
| PostgreSQL | ✅ Running |
| Redis | ✅ Running |
| API Gateway | ✅ Running |
| Subdomains | ✅ Working (via Cloudflare) |
| HTTPS | ✅ Enabled (Cloudflare) |

---

## 📞 Need Help?

1. **Quick start?** → [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md)
2. **Architecture?** → [ARCHITECTURE_FUTURE.md](./ARCHITECTURE_FUTURE.md)
3. **Development?** → [DEVELOPMENT.md](./DEVELOPMENT.md)
4. **All docs** → [INDEX.md](./INDEX.md)

---

**Last Updated**: December 20, 2024
