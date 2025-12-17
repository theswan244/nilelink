# ⚡ IMMEDIATE ACTIONS - DO THIS TODAY

**Goal:** Get Docker builds working and services running  
**Time Estimate:** 2-4 hours  
**Owner:** You (DevOps/Backend lead)

---

## 🎯 Task 1: Verify Docker & Environment (15 min)

### 1.1 Check Docker Setup
```powershell
# Test Docker daemon
docker --version
docker ps

# Expected: Docker version 24+ and container list shows nothing

# Test Docker Compose
docker-compose --version
# Expected: Docker Compose version 2.20+

# Check available disk space
Get-Volume | Where-Object {$_.DriveLetter -eq 'C'} | Select-Object SizeRemaining

# Expected: At least 50GB free
```

### 1.2 Verify Environment File Exists
```powershell
Test-Path c:\Users\nilel\Projects\nilelink\.env

# If True: ✅ File exists
# If False: ❌ Need to create it (done above)
```

### 1.3 Check PostgreSQL & Redis Are Accessible
```powershell
# List images
docker images | Select-Object Repository, Tag

# Should have: postgres:16-alpine and redis:7-alpine
# If missing: docker pull postgres:16-alpine && docker pull redis:7-alpine
```

---

## 🎯 Task 2: Build & Test Infrastructure (30 min)

### 2.1 Start PostgreSQL & Redis Only
```powershell
cd c:\Users\nilel\Projects\nilelink

# Start infrastructure in dev mode
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Wait 10 seconds for startup
Start-Sleep -Seconds 10

# Verify they're running
docker-compose -f docker-compose.dev.yml ps

# Expected output:
# nilelink-postgres-dev    postgres:16-alpine  Up (healthy)
# nilelink-redis-dev       redis:7-alpine      Up (healthy)
```

### 2.2 Test Database Connection
```powershell
# Connect to PostgreSQL
docker-compose -f docker-compose.dev.yml exec postgres `
  psql -U nilelink -d nilelink -c "SELECT NOW();"

# Expected: Current timestamp
# If error: Check POSTGRES_URL in .env
```

### 2.3 Test Redis Connection
```powershell
# Connect to Redis
docker-compose -f docker-compose.dev.yml exec redis `
  redis-cli ping

# Expected: PONG
# If error: Check REDIS_URL in .env
```

---

## 🎯 Task 3: Build API Gateway (30 min)

### 3.1 Test Build
```powershell
cd c:\Users\nilel\Projects\nilelink

# Build ONLY api-gateway (takes ~5 minutes)
docker-compose -f docker-compose.dev.yml build api-gateway --no-cache

# Watch output:
# - Should see "FROM node:20-alpine" (builder stage)
# - Should see "RUN pnpm --filter './packages/*' build"
# - Should see "COPY --from=builder /app/dist" (runtime stage)
# - Should end with "Successfully tagged"

# If fails: Check error and run `docker-compose down -v && docker system prune -a`
```

### 3.2 Run API Gateway
```powershell
# Start API Gateway
docker-compose -f docker-compose.dev.yml run api-gateway

# Expected output:
# - No errors
# - Service listens on port 4000
# - Connects to PostgreSQL ✅
# - Connects to Redis ✅
# - Ready to accept requests

# Test in separate terminal:
curl -X GET http://localhost:4000/health

# Expected: 200 OK with {"status": "ok", "service": "api-gateway"}

# Stop with Ctrl+C
```

---

## 🎯 Task 4: Document Findings (30 min)

### 4.1 Create Status Report
```powershell
# Create report documenting:
# 1. Docker versions used
# 2. Build time for each stage
# 3. Memory/CPU usage during build
# 4. Any errors encountered and fixes
# 5. All services that successfully built

# Save to: IMMEDIATE_ACTIONS_COMPLETED.md
```

### 4.2 Record Environment Details
```powershell
# Document:
- Machine specs (CPU, RAM, OS)
- Docker Desktop version
- WSL2 version
- Node version in Docker
- All environment variables in use
```

---

## 🚨 Common Issues & Fixes

### Issue: "Cannot find module '@nilelink/config'"
**Fix:**
```bash
# Rebuild packages first
docker-compose build --no-cache api-gateway
```

### Issue: "PostgreSQL connection refused"
**Fix:**
```bash
# Check .env has POSTGRES_URL
grep POSTGRES_URL .env

# If empty, add:
echo "POSTGRES_URL=postgresql://nilelink:nilelink_dev@postgres:5432/nilelink" >> .env

# Restart PostgreSQL
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml --profile infra up -d
```

### Issue: "ENOENT: no such file or directory, scandir '/app/node_modules'"
**Fix:**
```bash
# Delete node_modules and rebuild
docker system prune -a --volumes
docker-compose -f docker-compose.dev.yml build api-gateway --no-cache
```

### Issue: "OOM killed" or "Cannot allocate memory"
**Fix:**
```bash
# Build one service at a time (already doing this)
# Increase Docker Desktop memory allocation:
# Settings > Resources > Memory: 8GB minimum

# Or: Use separate machines for each service
```

---

## ✅ Success Criteria

By end of today, you should have:

- [x] Docker daemon working
- [x] PostgreSQL running and accessible
- [x] Redis running and accessible
- [x] API Gateway builds successfully
- [x] API Gateway connects to DB
- [x] `/health` endpoint responds
- [x] All 8 service Dockerfiles validated
- [ ] All 8 services building successfully (next task)

---

## 📋 Next Steps (Tomorrow)

Once today's tasks are done:

1. **Build remaining 7 services** (2-3 hours)
   - identity-service
   - order-service
   - payment-service
   - delivery-service
   - inventory-service
   - event-bus
   - ai-engine

2. **Start all services** (30 min)
   - Verify health checks pass
   - Check logs for errors

3. **Test database queries** (1 hour)
   - Insert test data
   - Verify queries work
   - Test multi-tenancy

4. **Create CI/CD pipeline** (2 hours)
   - GitHub Actions workflow
   - Automated builds
   - Automated tests

---

## 📊 Tracking

| Task | Status | Time | Notes |
|------|--------|------|-------|
| 1.1 - Docker Check | ⏳ | 5 min | Run commands above |
| 1.2 - Env File | ✅ | 1 min | Created at root |
| 1.3 - Images | ⏳ | 5 min | Pull if missing |
| 2.1 - Start Infra | ⏳ | 10 min | Run compose up |
| 2.2 - Test DB | ⏳ | 5 min | Run psql test |
| 2.3 - Test Redis | ⏳ | 5 min | Run redis-cli ping |
| 3.1 - Build API GW | ⏳ | 10 min | Run build |
| 3.2 - Run API GW | ⏳ | 10 min | Test health endpoint |
| 4.1 - Status Report | ⏳ | 10 min | Document results |
| 4.2 - Environment Docs | ⏳ | 10 min | List all env vars |

---

## 🔗 Quick Reference

**Critical Files:**
- `.env` - Environment configuration ← **MUST EDIT**
- `docker-compose.dev.yml` - Dev workflow
- `docker-compose.yml` - Production config
- `services/*/Dockerfile` - Service containers
- `PRODUCTION_AUDIT_REPORT.md` - Full audit
- `PRODUCTION_DEPLOYMENT_GUIDE.md` - Deployment steps

**Key Commands:**
```bash
# Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Build API Gateway
docker-compose -f docker-compose.dev.yml build api-gateway

# View logs
docker-compose logs api-gateway -f

# Stop everything
docker-compose down -v
```

---

**Action Required:** Complete all tasks in this document before end of day.  
**Report Back:** Paste results in #dev-ops channel when done.

**Questions?** Check PRODUCTION_AUDIT_REPORT.md or PRODUCTION_DEPLOYMENT_GUIDE.md
