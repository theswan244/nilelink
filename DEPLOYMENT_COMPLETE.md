# NileLink Production Deployment Checklist

## ✅ Pre-Deployment Phase

### Infrastructure Preparation
- [ ] Acquire or allocate server (Ubuntu 22.04+, 2+ vCPU, 4+ GB RAM)
- [ ] Get static public IP address
- [ ] Note IP address: `_________________`
- [ ] SSH access verified to server

### Domain & DNS
- [ ] Register domain (nilelink.app)
- [ ] Cloudflare account created
- [ ] Domain transferred to Cloudflare (or nameservers updated)
- [ ] Cloudflare DNS wildcard record created:
  - Type: A
  - Name: * (wildcard)
  - Value: Server IP
  - Proxy: ON (Proxied)
- [ ] Cloudflare root domain record created:
  - Type: A
  - Name: nilelink.app (root)
  - Value: Server IP
  - Proxy: ON
- [ ] Cloudflare SSL/TLS settings:
  - [ ] SSL/TLS mode: Full (Strict)
  - [ ] Auto HTTPS Rewrites: ON
  - [ ] Always Use HTTPS: ON
- [ ] DNS propagation verified (5-30 minutes):
  ```bash
  nslookup nilelink.app
  nslookup api.nilelink.app
  ```

---

## 🔧 Server Setup Phase

### Docker Installation
- [ ] SSH into server
- [ ] Update system:
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```
- [ ] Install Docker:
  ```bash
  curl -fsSL https://get.docker.com | sudo sh
  ```
- [ ] Add user to docker group:
  ```bash
  sudo usermod -aG docker ubuntu
  ```
- [ ] Install Docker Compose:
  ```bash
  sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  ```
- [ ] Verify installation:
  ```bash
  docker --version
  docker-compose --version
  ```

### Project Cloning
- [ ] Clone repository:
  ```bash
  cd ~
  git clone https://github.com/theswan244/nilelink.git
  cd nilelink
  ```
- [ ] Verify key files exist:
  - [ ] `docker-compose.prod.yml`
  - [ ] `infrastructure/nginx/nginx.conf`
  - [ ] `apps/landing/`
  - [ ] `.env.production.example`

---

## 🔐 Security & Secrets Phase

### Environment Variables
- [ ] Copy template:
  ```bash
  cp .env.production.example .env.production
  ```
- [ ] Edit with secure values:
  ```bash
  nano .env.production
  ```
- [ ] Generate strong passwords (32+ chars each):
  ```bash
  openssl rand -base64 32
  ```
- [ ] Set in .env.production:
  - [ ] `DB_PASSWORD` (PostgreSQL)
  - [ ] `REDIS_PASSWORD` (Redis)
  - [ ] `JWT_SECRET`
  - [ ] `ENCRYPTION_KEY`
  - [ ] `SESSION_SECRET`
- [ ] Update domain URLs:
  - [ ] `MAIN_DOMAIN=nilelink.app`
  - [ ] `NEXT_PUBLIC_API_URL=https://api.nilelink.app`
  - [ ] `CORS_ORIGIN=https://nilelink.app`
- [ ] Add to .gitignore (if not already):
  ```bash
  echo ".env.production" >> .gitignore
  git add .gitignore
  git commit -m "security: protect production env"
  ```
- [ ] Verify .env.production is NOT in git:
  ```bash
  git status
  ```

### File Permissions
- [ ] Secure .env.production:
  ```bash
  chmod 600 .env.production
  ```
- [ ] Verify Nginx config readable:
  ```bash
  ls -l infrastructure/nginx/nginx.conf
  ```

---

## 🏗️ Build Phase

### Docker Image Building
- [ ] Load environment:
  ```bash
  export $(cat .env.production | xargs)
  ```
- [ ] Build all images (takes 10-15 minutes):
  ```bash
  docker-compose -f docker-compose.prod.yml build
  ```
- [ ] Verify images created:
  ```bash
  docker images | grep nilelink
  ```
- [ ] Expected images:
  - [ ] nilelink-nginx
  - [ ] nilelink-postgres
  - [ ] nilelink-redis
  - [ ] nilelink-landing
  - [ ] nilelink-api-gateway
  - [ ] nilelink-customer
  - [ ] nilelink-delivery
  - [ ] nilelink-inventory
  - [ ] nilelink-owner
  - [ ] nilelink-pos
  - [ ] nilelink-supplier

---

## 🚀 Deployment Phase

### Start Services
- [ ] Create network (if not auto-created):
  ```bash
  docker network create nilelink-network 2>/dev/null || true
  ```
- [ ] Start services:
  ```bash
  docker-compose -f docker-compose.prod.yml up -d
  ```
- [ ] Verify all services running:
  ```bash
  docker-compose -f docker-compose.prod.yml ps
  ```
- [ ] Expected status: All services UP

### Service Verification
- [ ] Check logs for errors:
  ```bash
  docker-compose -f docker-compose.prod.yml logs
  ```
- [ ] Postgres healthy:
  ```bash
  docker exec nilelink-postgres pg_isready -U postgres
  ```
- [ ] Redis healthy:
  ```bash
  docker exec nilelink-redis redis-cli ping
  ```
- [ ] Nginx healthy:
  ```bash
  curl -I http://localhost/health
  ```

---

## 🧪 Testing Phase

### DNS Resolution
- [ ] Test from server:
  ```bash
  nslookup nilelink.app
  nslookup api.nilelink.app
  ```
- [ ] Should show your server IP

### Service Health Checks
- [ ] Landing page health:
  ```bash
  curl -I https://nilelink.app
  ```
  Expected: 200 OK
- [ ] API gateway health:
  ```bash
  curl -I https://api.nilelink.app/health
  ```
  Expected: 200 OK
- [ ] Nginx health:
  ```bash
  curl -I https://api.nilelink.app
  ```
  Expected: 200 (or 404 if specific endpoint)

### Browser Testing (HTTPS)
Access from browser (outside server):
- [ ] https://nilelink.app
  - [ ] Page loads
  - [ ] Shows 🔒 HTTPS lock
  - [ ] Displays app grid
  - [ ] Health indicator visible
- [ ] https://api.nilelink.app
  - [ ] Returns JSON response
  - [ ] Health endpoint working
- [ ] https://pos.nilelink.app
  - [ ] POS app loads
  - [ ] All subdomains routed correctly
- [ ] https://customer.nilelink.app
- [ ] https://delivery.nilelink.app
- [ ] https://inventory.nilelink.app
- [ ] https://owner.nilelink.app
- [ ] https://supplier.nilelink.app

### API & Database
- [ ] API can connect to database:
  ```bash
  curl -I https://api.nilelink.app/api/status
  ```
  Should include database status
- [ ] Create test data in one app
- [ ] Verify accessible across services

### Performance
- [ ] Page load time < 3 seconds
- [ ] API response < 500ms
- [ ] No 502/503 errors in logs

---

## 📊 Monitoring Phase

### Health Check Dashboard
- [ ] Landing page shows all apps status
- [ ] Green indicator for healthy services
- [ ] Updates in real-time

### Log Collection
- [ ] Set up log rotation:
  ```bash
  docker-compose -f docker-compose.prod.yml config | grep -A 5 logging
  ```
- [ ] Monitor disk space:
  ```bash
  df -h /var/lib/docker
  ```
- [ ] Alert if >90% full

### Metrics & Alerts
- [ ] (Optional) Set up Prometheus scraping
- [ ] (Optional) Configure alerting rules
- [ ] (Optional) Set up Grafana dashboard

---

## 🔄 Post-Deployment Phase

### Backup Strategy
- [ ] Create PostgreSQL backup:
  ```bash
  docker exec nilelink-postgres pg_dump -U postgres nilelink > backup.sql
  ```
- [ ] Store backups securely
- [ ] Test restore procedure
- [ ] Set up automated backups (cron job)

### Security Hardening
- [ ] Change default Postgres password
- [ ] Change default Redis password
- [ ] Update all JWT secrets
- [ ] Enable firewall:
  ```bash
  sudo ufw allow 22
  sudo ufw allow 80
  sudo ufw allow 443
  sudo ufw enable
  ```
- [ ] Restrict Docker port access:
  ```bash
  sudo ufw deny 2375
  ```

### Maintenance
- [ ] Document deployment date: `_________________`
- [ ] Document admin contacts
- [ ] Set up monitoring alerts
- [ ] Create runbook for common operations
- [ ] Schedule regular updates (monthly)

### Documentation
- [ ] Update deployment README
- [ ] Document all secrets location
- [ ] Create runbooks for:
  - [ ] Restart services
  - [ ] Scale services
  - [ ] Database recovery
  - [ ] SSL renewal (Cloudflare handles)
- [ ] Archive this checklist

---

## 🆘 Troubleshooting Checklist

### If Services Won't Start
- [ ] Check .env.production exists
- [ ] Check passwords don't have special chars
- [ ] Check ports not in use:
  ```bash
  sudo lsof -i :80
  sudo lsof -i :443
  sudo lsof -i :5432
  ```
- [ ] Check Docker logs:
  ```bash
  docker-compose -f docker-compose.prod.yml logs
  ```
- [ ] Check disk space:
  ```bash
  df -h
  ```

### If DNS Not Resolving
- [ ] Wait 5-30 minutes (DNS propagation)
- [ ] Clear local DNS cache:
  ```bash
  sudo systemctl restart systemd-resolved
  ```
- [ ] Verify Cloudflare settings
- [ ] Check A records in Cloudflare (both * and root)

### If HTTPS Not Working
- [ ] Verify Cloudflare SSL/TLS mode: Full (Strict)
- [ ] Check SSL/TLS certificate on Cloudflare
- [ ] Verify HTTPS Rewrites enabled
- [ ] Clear browser cache and retry

### If 502 Bad Gateway
- [ ] Check backend service running:
  ```bash
  docker-compose -f docker-compose.prod.yml ps
  ```
- [ ] Check Nginx routing:
  ```bash
  curl -v https://nilelink.app
  ```
- [ ] Check backend logs:
  ```bash
  docker-compose -f docker-compose.prod.yml logs [service-name]
  ```

### If Database Won't Connect
- [ ] Check Postgres running:
  ```bash
  docker ps | grep postgres
  ```
- [ ] Check credentials in .env.production
- [ ] Check database migrations ran
- [ ] Check container logs:
  ```bash
  docker logs nilelink-postgres
  ```

---

## ✨ Success Criteria

**All boxes checked = Production Ready!**

- [ ] All 8 domains accessible via HTTPS 🔒
- [ ] Landing page shows health status
- [ ] API responding to requests
- [ ] Database connected and working
- [ ] Redis caching operational
- [ ] All apps loaded and functional
- [ ] Logs being collected properly
- [ ] Backups created and tested
- [ ] Security hardening complete
- [ ] Documentation up to date

---

## 📞 Quick Reference

**Deployment Status:**
- Deployed: `_________________`
- Server IP: `_________________`
- Main Domain: `nilelink.app`
- Admin Contact: `_________________`
- On-Call Contact: `_________________`

**Common Commands:**
```bash
# Status
docker-compose -f docker-compose.prod.yml ps

# Logs
docker-compose -f docker-compose.prod.yml logs -f [service]

# Restart
docker-compose -f docker-compose.prod.yml restart [service]

# Stop all
docker-compose -f docker-compose.prod.yml down

# Backup DB
docker exec nilelink-postgres pg_dump -U postgres nilelink > backup-$(date +%Y%m%d).sql

# Update (rebuild & restart)
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

---

**🎉 Congratulations! Your NileLink platform is live!**

For detailed setup guide, see: [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md)
