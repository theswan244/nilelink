# 📋 NileLink Quick Reference Card

**Print this or keep nearby while working**

---

## 🎯 TODAY'S TASKS (2-4 hours)

```
1. [ ] Verify Docker runs
   docker --version
   docker ps

2. [ ] Check .env exists
   Test-Path .env

3. [ ] Start infrastructure
   docker-compose -f docker-compose.dev.yml --profile infra up -d

4. [ ] Test database
   docker-compose -f docker-compose.dev.yml exec postgres psql -U nilelink -d nilelink -c "SELECT NOW();"

5. [ ] Build API Gateway
   docker-compose -f docker-compose.dev.yml build api-gateway --no-cache

6. [ ] Run API Gateway
   docker-compose -f docker-compose.dev.yml run api-gateway

7. [ ] Test health endpoint
   curl http://localhost:4000/health

8. [ ] Check logs for errors
   docker logs nilelink-api-gateway-dev
```

---

## 🚨 CRITICAL FIXES (This week)

```
PRIORITY 1 - Database Connections (30 min)
□ Update 8 services to use process.env.POSTGRES_URL
□ Test each service connects

PRIORITY 2 - Dockerfile Paths (1 hour)
□ Change WORKDIR from /app/services/... to /app
□ Change CMD from ../../dist/... to dist/...
□ Rebuild all services

PRIORITY 3 - Health Checks (20 min)
□ Add healthcheck block to all 8 services in docker-compose.yml
□ Verify all respond to /health

PRIORITY 4 - Resource Limits (20 min)
□ Add deploy.resources to docker-compose.yml
□ Set limits: services max 512M, postgres 4G, redis 2G

PRIORITY 5 - Build & Test (2 hours)
□ Build all 8 services sequentially
□ Verify each starts without errors
```

---

## 📂 CRITICAL FILES

```
.env ........................ MUST EDIT - Production config
docker-compose.yml .......... Production setup
docker-compose.dev.yml ...... Development setup
services/*/Dockerfile ....... All 8 services
infrastructure/db/schema.sql  Database schema
```

---

## 🔧 ESSENTIAL COMMANDS

### Docker
```bash
# Start infrastructure only
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Build specific service
docker-compose build api-gateway --no-cache

# View logs
docker logs nilelink-api-gateway -f

# Stop all
docker-compose down

# Clean everything
docker-compose down -v && docker system prune -a
```

### Database
```bash
# Connect
docker-compose exec postgres psql -U nilelink -d nilelink

# List tables
\dt

# Count tables
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public';

# Insert test data
INSERT INTO tenants VALUES ('id', 'name', 'domain', '{}', 'active', NOW(), NOW(), NULL);
```

### Services
```bash
# Check health
curl http://localhost:4000/health
curl http://localhost:4001/health
# ... etc

# Test connection
curl -X GET http://localhost:4000/api/health
```

---

## 📊 SERVICE PORTS

```
Frontend Apps:
3000 = POS
3001 = Delivery
3002 = Supplier
3004 = Inventory
3005 = Owner
3006 = Customer

Backend Services:
4000 = API Gateway
4001 = Identity Service
4002 = Event Bus
4003 = Inventory Service
4004 = Order Service
4006 = Payment Service
4007 = Delivery Service
4008 = AI Engine

Infrastructure:
5432 = PostgreSQL
6379 = Redis
```

---

## 🔑 .ENV ESSENTIALS

```
# Database (MUST UPDATE)
POSTGRES_USER=nilelink
POSTGRES_PASSWORD=ChangeMe_SecurePassword123!
POSTGRES_URL=postgresql://nilelink:ChangeMe_SecurePassword123!@postgres:5432/nilelink

# Redis (MUST UPDATE)
REDIS_PASSWORD=ChangeMe_RedisPassword123!
REDIS_URL=redis://:ChangeMe_RedisPassword123!@redis:6379

# JWT (MUST UPDATE)
JWT_SECRET=ChangeMe_VeryLongRandomString123456!
JWT_REFRESH_SECRET=ChangeMe_VeryLongRandomString987654!

# CORS (MUST UPDATE)
CORS_ORIGIN=https://pos.nilelink.app,https://api.nilelink.app

# Node
NODE_ENV=production
LOG_LEVEL=info
```

---

## ✅ SUCCESS CHECKLIST

**Can you do these without errors?**

```
[ ] docker --version
[ ] docker ps
[ ] Docker Compose starts postgres: OK
[ ] Database responds: SELECT NOW()
[ ] Redis responds: PING = PONG
[ ] Build api-gateway: OK
[ ] api-gateway starts: No errors
[ ] /health endpoint: 200 OK
[ ] All 8 services build: OK
[ ] All services connect to DB: OK
```

---

## 🆘 COMMON ERRORS & FIXES

### "Cannot connect to database"
```
Check: Is .env POSTGRES_URL set correctly?
Fix:   POSTGRES_URL=postgresql://nilelink:password@postgres:5432/nilelink
Check: Is postgres container running?
Fix:   docker-compose -f docker-compose.dev.yml --profile infra up -d
```

### "Cannot find module '@nilelink/config'"
```
Check: Did build complete successfully?
Fix:   docker-compose build --no-cache api-gateway
```

### "OOM killed" or "Cannot allocate memory"
```
Check: Are you building multiple services in parallel?
Fix:   Build ONE service at a time
Increase: Docker Desktop memory to 8GB minimum
```

### "ENOENT: no such file or directory"
```
Fix: docker system prune -a --volumes
Fix: docker-compose build --no-cache api-gateway
```

### "Connection refused"
```
Check: Are postgres/redis running?
Fix:   docker-compose -f docker-compose.dev.yml ps
Check: Is health check passing?
Fix:   Wait 10 seconds and retry
```

---

## 📚 QUICK LINKS

**For Details:**
- Overview: [SETUP_SUMMARY.md](SETUP_SUMMARY.md)
- Actions: [IMMEDIATE_ACTIONS.md](IMMEDIATE_ACTIONS.md)
- Tracking: [CRITICAL_FIXES_CHECKLIST.md](CRITICAL_FIXES_CHECKLIST.md)
- Full Audit: [PRODUCTION_AUDIT_REPORT.md](PRODUCTION_AUDIT_REPORT.md)
- Deployment: [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
- Index: [INDEX.md](INDEX.md)

---

## ⏱️ TIME ESTIMATES

```
Today (Dec 17)
│
├─ Verify Docker setup ............... 15 min
├─ Build infrastructure ............. 10 min
├─ Test database .................... 5 min
├─ Build API Gateway ................ 5 min
├─ Fix critical issues .............. 1 hour
└─ Document results ................. 30 min
  TOTAL: 2-4 hours

This Week (Dec 18-22)
│
├─ Fix database connections ......... 30 min
├─ Fix Dockerfile paths ............. 1 hour
├─ Build all 8 services ............. 2 hours
├─ Test end-to-end .................. 1 hour
└─ Set up CI/CD ..................... 2 hours
  TOTAL: 6-7 hours

Next Week (Dec 23-27)
│
├─ Implement core features .......... 20 hours
├─ Testing .......................... 5 hours
├─ Security hardening ............... 5 hours
└─ Performance tuning ............... 5 hours
  TOTAL: 35 hours
```

---

## 🎯 DECISION TREE

```
Q: Can I run docker ps?
├─ YES → Continue to Docker Compose
└─ NO  → Install Docker Desktop

Q: Does .env exist?
├─ YES → Edit all ChangeMe_ values
└─ NO  → Already created, edit it

Q: Can you start postgres?
├─ YES → Continue to build services
└─ NO  → Check POSTGRES_URL in .env

Q: Can you build api-gateway?
├─ YES → Continue to next service
└─ NO  → Check logs, apply fixes from IMMEDIATE_ACTIONS.md

Q: Do all services start?
├─ YES → Proceed to CRITICAL_FIXES_CHECKLIST
└─ NO  → Apply fixes from PRODUCTION_AUDIT_REPORT.md
```

---

## 📊 PROGRESS TRACKER

```
Week 1: Get Docker working
  [ ] Docker commands work
  [ ] Infrastructure starts
  [ ] Database connects
  [ ] API Gateway builds
  [ ] Services boot
  
Week 2: Fix critical issues
  [ ] Database connections fixed
  [ ] Paths corrected
  [ ] Health checks added
  [ ] All services built
  [ ] CI/CD started
  
Week 3: Feature implementation
  [ ] Identity service complete
  [ ] Order service complete
  [ ] Payment integration done
  [ ] Core frontend features
  
Week 4: Testing & deployment
  [ ] Tests passing
  [ ] Security review done
  [ ] Monitoring configured
  [ ] Ready for production
```

---

## 🔒 SECURITY CHECKLIST

```
Before Production:
[ ] Change all default passwords
[ ] Generate strong JWT secrets
[ ] Enable HTTPS/SSL
[ ] Verify no hardcoded secrets in code
[ ] CORS whitelist configured
[ ] Database backups configured
[ ] Rate limiting enabled
[ ] Input validation on all endpoints
[ ] Authentication on all protected routes
[ ] Audit logging enabled
```

---

## 💡 REMEMBER

✅ **DO:**
- Build services ONE at a time
- Test after each change
- Keep .env secrets private
- Follow the checklist
- Document what you find

❌ **DON'T:**
- Run parallel builds (OOM!)
- Commit .env to Git
- Skip health checks
- Hardcode secrets
- Assume it works without testing

---

**Last Updated:** December 17, 2025  
**Print or bookmark this page**
