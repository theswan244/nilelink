# 🚀 NileLink Quick Reference Card

## 📖 Documentation Map

| Need | File |
|------|------|
| 🏠 **Start Here** | [INDEX.md](./INDEX.md) |
| 🌐 **Deploy to Production** | [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md) |
| ✅ **Deployment Checklist** | [DEPLOYMENT_COMPLETE.md](./DEPLOYMENT_COMPLETE.md) |
| 📊 **Project Status** | [STATUS.md](./STATUS.md) |
| ⚡ **Quick Commands** | [QUICK_START.md](./QUICK_START.md) |
| 👨‍💻 **Local Development** | [DEVELOPMENT.md](./DEVELOPMENT.md) |
| 🔌 **API Testing** | [API_TESTING.md](./API_TESTING.md) |
| 📋 **Project Overview** | [README.md](./README.md) |

---

## 🌐 Production Domains

```
nilelink.app              → Landing page + app directory
api.nilelink.app          → API Gateway
pos.nilelink.app          → POS System
customer.nilelink.app     → Customer Portal
delivery.nilelink.app     → Delivery Management
inventory.nilelink.app    → Inventory OS
owner.nilelink.app        → Owner Super App
supplier.nilelink.app     → Supplier Portal
```

All via HTTPS 🔒 with Cloudflare SSL/TLS

---

## ⚡ Essential Commands

### Development
```bash
pnpm install              # Install all dependencies
pnpm dev                  # Start all apps (hot reload)
pnpm build                # Build all packages
pnpm lint                 # Lint code
docker-compose -f docker-compose.dev.yml up -d  # Start infrastructure
```

### Production Deploy
```bash
# Setup
cp .env.production.example .env.production
nano .env.production      # Edit with your secrets

# Deploy
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Manage
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
docker-compose -f docker-compose.prod.yml restart [service]
docker-compose -f docker-compose.prod.yml down
```

---

## 🔐 Critical Security

⚠️ **Never commit .env.production to git!**

```bash
# Generate strong passwords (32+ chars)
openssl rand -base64 32

# Add to .gitignore
echo ".env.production" >> .gitignore

# Set restrictive permissions
chmod 600 .env.production
```

**Cloudflare SSL/TLS MUST be:** `Full (Strict)` ❌ NOT Flexible

---

## 🧪 Testing URLs

### Local Development
```
http://localhost:3000     → Landing
http://localhost:3001-3006 → Apps
http://localhost:4000     → API
```

### Production
```
https://nilelink.app      → Landing
https://api.nilelink.app  → API (should return 200 OK)
https://pos.nilelink.app  → POS (should load with 🔒)
```

---

## 📁 Key Files

**Infrastructure:**
- `docker-compose.prod.yml` - Production setup
- `infrastructure/nginx/nginx.conf` - Subdomain routing
- `apps/landing/` - Landing page app

**Configuration:**
- `.env.production.example` - Template (safe to commit)
- `.env.production` - Secrets (NEVER commit!)

**Documentation:**
- `PRODUCTION_SETUP.md` - Complete deployment guide
- `DEPLOYMENT_COMPLETE.md` - Step-by-step checklist
- `STATUS.md` - What was built

---

## ✅ Deployment in 5 Steps

1. **Cloudflare DNS**
   - Wildcard A record: * → Your Server IP
   - Root A record: nilelink.app → Your Server IP
   - SSL/TLS: Full (Strict)

2. **Server Setup**
   - Ubuntu 22.04+
   - Docker installed
   - Project cloned

3. **Configuration**
   - Copy `.env.production.example` → `.env.production`
   - Fill in all passwords/secrets
   - Keep `.env.production` out of git

4. **Deploy**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   docker-compose -f docker-compose.prod.yml up -d
   ```

5. **Verify**
   ```bash
   curl -I https://nilelink.app
   curl -I https://api.nilelink.app/health
   ```

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| DNS not resolving | Wait 5-30 min, test with `nslookup nilelink.app` |
| 502 Bad Gateway | Check logs: `docker-compose logs [service]` |
| HTTPS not working | Verify Cloudflare SSL/TLS = Full (Strict) |
| Services won't start | Check `.env.production` for typos/quotes |
| Database connection error | Verify DB_PASSWORD in `.env.production` |

**Detailed help:** See [PRODUCTION_SETUP.md#troubleshooting](./PRODUCTION_SETUP.md#troubleshooting)

---

## 📊 Service Architecture

```
Cloudflare (DNS + SSL/TLS)
    ↓
Nginx Reverse Proxy
    ↓ (Routes based on domain)
├─ Landing app (3000)
├─ API Gateway (4000)
├─ 6 Frontend apps (3001-3006)
    ↓
├─ PostgreSQL (Database)
├─ Redis (Cache)
└─ Internal Docker network
```

---

## 🎯 Important Endpoints

**Health Checks:**
```bash
curl https://nilelink.app/health            # Landing health
curl https://api.nilelink.app/health        # API health
curl https://api.nilelink.app/api/status    # API status
```

**API Documentation:**
```
https://api.nilelink.app/docs               # Swagger UI (if enabled)
https://api.nilelink.app/                   # API root
```

---

## �� Responsive Access

All apps are fully responsive:
- Desktop: Full width
- Tablet: Optimized layout
- Mobile: Touch-friendly UI

All subdomains work on:
- HTTP/HTTPS ✅
- IPv4 & IPv6 ✅
- All modern browsers ✅

---

## 💡 Pro Tips

1. **Use Cloudflare Page Rules** for additional caching
2. **Enable Log Streaming** in Cloudflare for real-time logs
3. **Set up Email Notifications** for DNS changes
4. **Regular Backups**: Schedule daily PostgreSQL backups
5. **Monitor Disk Space**: Check `/var/lib/docker` regularly

---

## 🔗 External Links

- [Cloudflare Dashboard](https://dash.cloudflare.com)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Next.js Documentation](https://nextjs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## 📞 Support

**Documentation:**
- First time? → [INDEX.md](./INDEX.md)
- Need to deploy? → [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md)
- Have issues? → [DEPLOYMENT_COMPLETE.md](./DEPLOYMENT_COMPLETE.md)
- Want quick commands? → [QUICK_START.md](./QUICK_START.md)

---

**Status: ✅ PRODUCTION READY**  
**Created: December 20, 2024**  
**Version: 1.0.0**
