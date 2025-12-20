# NileLink

**Enterprise-grade ecosystem for POS, Delivery, Supplier, Merchant, and Customer systems.**

🚀 **Early Access**: Now running on GitHub Codespaces with Cloudflare redirects (zero cost)

---

## ⚡ Quick Start (GitHub Codespaces)

Get NileLink running publicly in minutes:

```bash
# 1. Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up -d

# 2. Install dependencies
pnpm install

# 3. Start all services
pnpm dev

# 4. Access via Cloudflare domain
https://pos.nilelink.app       # POS System
https://api.nilelink.app       # API Gateway
https://customer.nilelink.app  # Customer App
```

**See**: [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md) for detailed Codespaces setup

---

## 📋 What is NileLink?

A complete **ecosystem** for restaurant/retail operations:

- **POS**: Point of Sale system
- **Delivery**: Delivery management & tracking
- **Supplier**: Supplier management portal
- **Inventory**: Stock & warehouse management
- **Owner**: Business owner dashboard
- **Customer**: Customer-facing app
- **API Gateway**: Central routing & authentication
- **Event Bus**: Real-time communication

## 🏗️ Architecture

NileLink is a **monorepo** using pnpm workspaces:

```
nilelink/
├── apps/                    # Frontend applications (Next.js)
│   ├── pos/                # Point of Sale (port 3000)
│   ├── customer/           # Customer App (port 3001)
│   ├── delivery/           # Delivery Management (port 3002)
│   ├── inventory/          # Inventory System (port 3003)
│   ├── owner/              # Owner Dashboard (port 3004)
│   ├── supplier/           # Supplier Portal (port 3005)
│   └── landing/            # Landing Page + App Directory
├── services/               # Backend microservices
│   ├── api-gateway/        # API Gateway (port 4000)
│   ├── identity-service/   # Authentication
│   ├── order-service/      # Order Management
│   ├── inventory-service/  # Inventory Logic
│   ├── payment-service/    # Payment Processing
│   ├── delivery-service/   # Delivery Logic
│   ├── event-bus/          # Event Streaming
│   └── ai-engine/          # Analytics & AI
├── packages/               # Shared packages
│   ├── types/              # TypeScript definitions
│   ├── config/             # Configuration
│   ├── shared/             # Shared utilities
│   ├── web3/               # Web3 abstractions
│   ├── db/                 # Database client
│   ├── ui/                 # Shared UI components
│   └── offline/            # Offline support
└── infrastructure/         # Infrastructure configs
    ├── db/                 # Database initialization
    └── nginx/              # Reverse proxy config (prod)
```

---

## 🔧 Development Commands

```bash
# Start infrastructure (PostgreSQL, Redis)
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Install and run everything
pnpm install && pnpm dev

# Run specific service
docker-compose -f docker-compose.dev.yml up api-gateway

# View logs
docker-compose logs -f [service-name]

# Stop everything
docker-compose down
```

---

## 🌍 Deployment Options

### Current: GitHub Codespaces (Zero Cost)

✅ **Active**: Using GitHub Codespaces + Cloudflare redirects

- **No cost**: 60 free hours/month (GitHub Pro)
- **Public access**: Via Cloudflare domain redirects
- **All services**: Running in containers
- **Setup**: See [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md)

### Future: VPS Deployment

🚀 **Coming Soon**: Production deployment to paid VPS

When ready to migrate from Codespaces to a permanent VPS:

1. **See**: `.archived/PRODUCTION_SETUP.md.archive` (restoration guide)
2. **Use**: `docker-compose.prod.yml` (marked as FUTURE_USE)
3. **Follow**: Step-by-step setup with Nginx + Cloudflare

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md) | Codespaces setup (15 min) |
| [CLOUDFLARE_REDIRECTS.md](./CLOUDFLARE_REDIRECTS.md) | Subdomain routing config |
| [CODESPACES_DEPLOYMENT.md](./CODESPACES_DEPLOYMENT.md) | Detailed Codespaces guide |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System architecture deep-dive |
| [docs/ECOSYSTEM_OVERVIEW.md](./docs/ECOSYSTEM_OVERVIEW.md) | Feature overview |
| [docs/api-guide.md](./docs/api-guide.md) | API endpoints reference |
| `.archived/PRODUCTION_SETUP.md.archive` | VPS setup (future use) |

---

## 🔐 Security

- All secrets in environment variables
- `.env.codespaces` for development (safe defaults)
- `.env.production` for VPS deployment (never commit)
- Use strong JWT secrets in production
- Enable HTTPS (automatic with Cloudflare)

---

## 📊 Tech Stack

**Frontend**: Next.js, React, TypeScript, Tailwind CSS  
**Backend**: Node.js, Express, TypeScript, Event-driven architecture  
**Database**: PostgreSQL 16, Redis 7  
**Infrastructure**: Docker, Docker Compose, Nginx (future)  
**Deployment**: GitHub Codespaces (now), VPS (future)  
**Domain**: Cloudflare for DNS & SSL/TLS



