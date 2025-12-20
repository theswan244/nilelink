# Architecture & Future Production Deployment

## Current Architecture (Codespaces - Early Access)

```
┌─────────────────────────────────────────────────────────┐
│                  Internet Users                         │
└────────────────┬────────────────────────────────────────┘
                 │ HTTPS via Cloudflare
                 ▼
┌─────────────────────────────────────────────────────────┐
│          Cloudflare (Free Tier)                         │
│  • DNS resolution                                       │
│  • SSL/TLS (automatic)                                  │
│  • Redirect rules to Codespaces URLs                    │
│  • DDoS protection                                      │
└────────────────┬────────────────────────────────────────┘
                 │ HTTPS redirect
                 ▼
┌─────────────────────────────────────────────────────────┐
│     GitHub Codespaces (Free 60 hours/month)            │
│                                                         │
│  Ubuntu 24.04 Container                               │
│  ├─ Port 3000: Landing Page                           │
│  ├─ Port 3001: Customer App                           │
│  ├─ Port 3002: Delivery App                           │
│  ├─ Port 3003: Inventory App                          │
│  ├─ Port 3004: Owner App                              │
│  ├─ Port 3005: Supplier App                           │
│  ├─ Port 3006: POS App                                │
│  ├─ Port 4000: API Gateway                            │
│  ├─ Port 5432: PostgreSQL 16                          │
│  ├─ Port 6379: Redis 7                                │
│  └─ [Other services: event-bus, ai-engine, etc]       │
│                                                         │
│  Services: Docker Compose network (nilelink-network)  │
│  Storage: GitHub Codespaces volume                    │
│  Logs: Docker compose logs                            │
└─────────────────────────────────────────────────────────┘
```

### Key Points

- ✅ **Zero cost**: GitHub Pro includes 60 free Codespaces hours/month
- ✅ **Subdomains work**: Cloudflare redirect rules make subdomains functional
- ✅ **HTTPS by default**: Cloudflare handles SSL/TLS
- ✅ **All services running**: Full backend + 6+ frontend apps
- ✅ **Development-grade**: Perfect for early access and testing
- ⚠️ **Ephemeral**: Codespaces are temporary; data resets between sessions

### Usage

1. **Start Codespaces** - Open repo in GitHub Codespaces
2. **Run services** - `docker-compose -f docker-compose.dev.yml --profile infra --profile services up -d`
3. **Install deps** - `pnpm install && pnpm dev`
4. **Get public URL** - Copy from VS Code Ports panel
5. **Update Cloudflare** - Redirect rules point to your Codespaces URL
6. **Access via domain** - Visit `https://pos.nilelink.app` etc.

**See**: [EARLY_ACCESS_QUICK_START.md](./EARLY_ACCESS_QUICK_START.md)

---

## Future Architecture (VPS - Production)

This is the target architecture **after early access phase** when deploying to a paid VPS.

```
┌─────────────────────────────────────────────────────────┐
│                  Internet Users                         │
└────────────────┬────────────────────────────────────────┘
                 │ HTTPS via Cloudflare
                 ▼
┌─────────────────────────────────────────────────────────┐
│       Cloudflare (Free Tier)                            │
│  • Wildcard DNS: *.nilelink.app → Server IP            │
│  • SSL/TLS (automatic)                                  │
│  • DDoS/bot protection                                  │
│  • Performance optimization                             │
└────────────────┬────────────────────────────────────────┘
                 │ HTTPS (port 443)
                 ▼
┌─────────────────────────────────────────────────────────┐
│      Your VPS Server (Ubuntu 22.04)                     │
│  (Azure VM, DigitalOcean, AWS EC2, Linode, etc)       │
│                                                         │
│  Specs: 2vCPU, 4GB RAM, 50GB storage                  │
│                                                         │
│  ┌───────────────────────────────────────────────┐    │
│  │   Nginx Reverse Proxy (Port 80/443)            │    │
│  │   ├─ Listens on 0.0.0.0:80 → 443              │    │
│  │   ├─ Routes by Host header                     │    │
│  │   ├─ SSL certificates from Cloudflare          │    │
│  │   └─ infrastructure/nginx/nginx.conf           │    │
│  └────────┬──────────────────────────────────────┘    │
│           │ Internal network (docker bridge)           │
│  ┌────────▼──────────────────────────────────────┐    │
│  │  Docker Compose (nilelink-network)             │    │
│  │                                                │    │
│  │  Frontend Apps (all on port 3000 internally)  │    │
│  │  ├─ Landing Page                              │    │
│  │  ├─ POS (linked to pos.nilelink.app)          │    │
│  │  ├─ Customer (linked to customer...)          │    │
│  │  ├─ Delivery (linked to delivery...)          │    │
│  │  ├─ Inventory (linked to inventory...)        │    │
│  │  ├─ Owner (linked to owner...)                │    │
│  │  └─ Supplier (linked to supplier...)          │    │
│  │                                                │    │
│  │  Backend Services                              │    │
│  │  ├─ API Gateway (port 4000)                   │    │
│  │  ├─ Identity Service                           │    │
│  │  ├─ Event Bus                                  │    │
│  │  ├─ Order Service                              │    │
│  │  ├─ Inventory Service                          │    │
│  │  ├─ Payment Service                            │    │
│  │  ├─ Delivery Service                           │    │
│  │  └─ AI Engine                                  │    │
│  │                                                │    │
│  │  Data Layer                                    │    │
│  │  ├─ PostgreSQL 16 (port 5432 - internal)      │    │
│  │  └─ Redis 7 (port 6379 - internal)            │    │
│  └────────────────────────────────────────────────┘    │
│                                                         │
│  Volumes:                                              │
│  ├─ postgres_data/                                     │
│  ├─ redis_data/                                        │
│  └─ app_logs/                                          │
│                                                         │
│  Monitoring:                                           │
│  ├─ Health checks on all services                      │
│  ├─ JSON logging to files                              │
│  └─ Integration with external monitoring (optional)    │
└─────────────────────────────────────────────────────────┘
```

### Why This Architecture?

1. **Single Domain Routing** - All traffic through `*.nilelink.app`
2. **Nginx Gateway** - Routes subdomains to correct backend
3. **Internal Network** - Services communicate privately
4. **Scalability** - Apps can run multiple replicas
5. **Resilience** - Health checks + restart policies
6. **Security** - Only ports 80/443 exposed
7. **Cost-Effective** - Single VPS serves entire ecosystem

### VPS Specifications

| Aspect | Requirement |
|--------|------------|
| OS | Ubuntu 22.04 LTS |
| CPU | 2+ vCPU (can scale to 4+) |
| Memory | 4GB minimum (8GB recommended) |
| Storage | 50GB minimum (100GB for data) |
| Network | 100Mbps+ bandwidth |
| Cost | ~$10-20/month |

**Providers**: Azure, DigitalOcean, Linode, AWS EC2, Hetzner, Vultr

---

## Migration Path (Codespaces → VPS)

When ready to migrate from early access to permanent production:

### Phase 1: Preparation (Day 1)
```bash
# 1. Restore production documentation
cp .archived/PRODUCTION_SETUP.md.archive PRODUCTION_SETUP.md

# 2. Provision VPS
# - Choose provider (Azure/DigitalOcean/etc)
# - Get public IP address
# - Note: [SERVER_IP]

# 3. Setup Cloudflare DNS
# - Add wildcard A record: * → [SERVER_IP]
# - Add root A record: @ → [SERVER_IP]
# - Set SSL/TLS to "Full (Strict)"
```

### Phase 2: Server Setup (Day 2)
```bash
# 1. SSH to server
ssh ubuntu@[SERVER_IP]

# 2. Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu

# 3. Clone repository
git clone https://github.com/theswan244/nilelink.git
cd nilelink
```

### Phase 3: Deployment (Day 2-3)
```bash
# 1. Setup environment
cp .env.production.example .env.production
# Edit with production secrets

# 2. Build all images
docker-compose -f docker-compose.prod.yml build

# 3. Start services
docker-compose -f docker-compose.prod.yml up -d

# 4. Verify
docker-compose -f docker-compose.prod.yml ps
curl -I https://nilelink.app
curl -I https://api.nilelink.app/health
```

### Phase 4: Maintenance
```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f [service]

# Restart service
docker-compose -f docker-compose.prod.yml restart [service]

# Update code
git pull
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

**Full guide**: See `.archived/PRODUCTION_SETUP.md.archive`

---

## Configuration Differences

| Aspect | Codespaces | VPS |
|--------|-----------|-----|
| **Docker Compose** | `docker-compose.dev.yml` | `docker-compose.prod.yml` |
| **Environment** | `.env.codespaces` | `.env.production` |
| **Routing** | Cloudflare redirects | Nginx reverse proxy |
| **Ports** | 3000-4100 all exposed | Only 80/443 exposed |
| **Persistence** | Ephemeral | Persistent volumes |
| **Secrets** | Dev values (safe) | Real secrets (secure) |
| **Logging** | Console output | JSON files |
| **Monitoring** | Manual checks | Health checks + alerts |

---

## Files Overview

### Current (Early Access)
- ✅ `docker-compose.dev.yml` - Development setup
- ✅ `.env.codespaces` - Codespaces defaults
- ✅ `EARLY_ACCESS_QUICK_START.md` - Codespaces guide
- ✅ `CLOUDFLARE_REDIRECTS.md` - Redirect config
- ✅ `CODESPACES_DEPLOYMENT.md` - Full Codespaces walkthrough

### Future (VPS Production)
- 📦 `docker-compose.prod.yml` - Production setup (marked FUTURE_USE)
- 📦 `.env.production.example` - Production template
- 📦 `infrastructure/nginx/nginx.conf` - Reverse proxy config
- 📦 `.archived/PRODUCTION_SETUP.md.archive` - VPS guide (archived)
- 📦 `.archived/DEPLOYMENT_CHECKLIST.md.archive` - Deployment steps (archived)

---

## Maintenance & Operations

### During Early Access (Codespaces)
1. **Daily**: Restart Codespaces if needed
2. **Weekly**: Check service health
3. **As Needed**: Update code and redeploy
4. **Before Migration**: Export any important data

### During Production (VPS)
1. **Daily**: Check container health via health checks
2. **Weekly**: Review logs for errors
3. **Monthly**: Update dependencies
4. **Quarterly**: Disaster recovery test

---

## Disaster Recovery

### Codespaces
- **Data Loss**: Restart Codespaces resets everything
- **Backup**: Export database before restart
- **Recovery**: Redeploy from code + backups

### VPS
- **Data Loss**: Use persistent volumes + backups
- **Backup**: Daily PostgreSQL exports to cloud
- **Recovery**: Restore from latest backup + code

---

## Cost Comparison

| Aspect | Codespaces | VPS |
|--------|-----------|-----|
| **Base Cost** | Free (60 hrs/mo) | $10-20/mo |
| **Additional Hours** | ~$0.36/hr | Included |
| **Data Storage** | Limited (32GB) | 50-100GB |
| **Uptime** | Manual | 99.9% SLA (optional) |
| **Scalability** | Limited | Very high |
| **Use Case** | Development + early access | Production |

---

## Next Steps

1. ✅ **Now**: Use Codespaces for early access
2. 📊 **Monitor**: Track usage and feedback
3. 🎯 **Plan**: Decide on production timeline
4. 🚀 **Deploy**: Follow VPS migration guide when ready

---

**Last Updated**: December 20, 2024  
**Status**: Early Access via Codespaces, VPS deployment ready for future use
