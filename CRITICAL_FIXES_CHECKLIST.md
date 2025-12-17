# 🚨 CRITICAL FIXES CHECKLIST

**Status:** In Progress  
**Priority:** 🔴 MUST COMPLETE BEFORE PRODUCTION  
**Estimated Time:** 4-6 hours

---

## ✅ Phase 1: Configuration (30 min)

### C1.1 - Create .env File
- [x] **Status:** DONE
- **File:** `.env` (created)
- **What:** Production environment variables
- **Required vars:** 40+ configuration values
- **Action:** ✅ Already created above

**Verify:**
```bash
Test-Path c:\Users\nilel\Projects\nilelink\.env
# Should return: True
```

---

### C1.2 - Update Database URL in All Services
- [ ] **Status:** TODO
- **Urgency:** 🔴 CRITICAL
- **Files Affected:** 8 services
- **Issue:** Services need to use `process.env.POSTGRES_URL`

**Fix:**
```typescript
// ❌ OLD (hardcoded)
import postgres from 'postgres';
const db = postgres('postgresql://localhost:5432/nilelink');

// ✅ NEW (from environment)
import postgres from 'postgres';
const db = postgres(process.env.POSTGRES_URL!);
```

**Services to Update:**
```
□ services/api-gateway/src/index.ts
□ services/identity-service/src/index.ts
□ services/order-service/src/index.ts
□ services/payment-service/src/index.ts
□ services/delivery-service/src/index.ts
□ services/inventory-service/src/index.ts
□ services/event-bus/src/index.ts
□ services/ai-engine/src/index.ts
```

**Time:** 30 min (5 min per service)

---

### C1.3 - Verify All Env Vars in docker-compose.yml
- [ ] **Status:** TODO
- **Urgency:** 🟡 HIGH
- **File:** `docker-compose.yml`

**Check:**
```yaml
# Should have all services with proper environment block
services:
  api-gateway:
    environment:
      NODE_ENV: ${NODE_ENV}
      POSTGRES_URL: ${POSTGRES_URL}
      REDIS_URL: ${REDIS_URL}
      JWT_SECRET: ${JWT_SECRET}
      # ... etc
```

**Action:** Search for each service and verify env section

**Time:** 20 min

---

## ✅ Phase 2: Docker Fixes (1 hour)

### D2.1 - Fix Dockerfile WORKDIR Issues
- [ ] **Status:** TODO (Partially done)
- **Urgency:** 🔴 CRITICAL
- **Files Affected:** 8 Dockerfiles
- **Issue:** `WORKDIR /app/services/<name>` breaks in prod

**Current (WRONG):**
```dockerfile
WORKDIR /app/services/api-gateway
CMD ["node", "../../dist/services/api-gateway/src/index.js"]
```

**Should be:**
```dockerfile
WORKDIR /app
CMD ["node", "dist/services/api-gateway/src/index.js"]
```

**Services to Fix:**
```
□ services/api-gateway/Dockerfile
□ services/identity-service/Dockerfile
□ services/order-service/Dockerfile
□ services/payment-service/Dockerfile
□ services/delivery-service/Dockerfile
□ services/inventory-service/Dockerfile
□ services/event-bus/Dockerfile
□ services/ai-engine/Dockerfile
```

**Verification Command:**
```bash
# After fix, check Dockerfile
grep "^WORKDIR" services/api-gateway/Dockerfile
# Should output: WORKDIR /app

grep "^CMD" services/api-gateway/Dockerfile
# Should output: CMD ["node", "dist/services/..."]
```

**Time:** 30 min (3-4 min per service)

---

### D2.2 - Add Health Checks to ALL Services
- [ ] **Status:** TODO
- **Urgency:** 🟡 HIGH
- **File:** `docker-compose.yml`

**Add to each service:**
```yaml
api-gateway:
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:4000/health"]
    interval: 10s
    timeout: 5s
    retries: 3
    start_period: 30s
```

**Services Needing Health Checks:**
```
□ postgres (✅ already done)
□ redis (✅ already done)
□ api-gateway
□ identity-service
□ order-service
□ payment-service
□ delivery-service
□ inventory-service
□ event-bus
□ ai-engine
```

**Time:** 20 min (1 min per service)

---

### D2.3 - Add Resource Limits to docker-compose.yml
- [ ] **Status:** TODO
- **Urgency:** 🟡 MEDIUM
- **Issue:** Services can consume unlimited resources

**Add:**
```yaml
services:
  api-gateway:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

**Recommended Limits:**
```yaml
postgres:
  - cpus: '2'
  - memory: 4G

redis:
  - cpus: '1'
  - memory: 2G

api-gateway:
  - cpus: '1'
  - memory: 512M

identity-service/order-service/etc:
  - cpus: '0.5'
  - memory: 256M
```

**Time:** 20 min

---

## ✅ Phase 3: Build & Test (2 hours)

### T3.1 - Test Build Each Service
- [ ] **Status:** TODO
- **Urgency:** 🔴 CRITICAL

**Procedure for each service:**
```bash
# Set NODE_ENV=production
$env:NODE_ENV = "production"

# Build
docker-compose build api-gateway --no-cache

# Check output for:
# ✅ "FROM node:20-alpine" (builder)
# ✅ "pnpm fetch"
# ✅ "pnpm --filter" builds
# ✅ "COPY --from=builder"
# ✅ Final "Successfully tagged"

# If fails: Check error and fix
```

**Build Order (sequential, do NOT parallel):**
```
1. □ api-gateway       (5 min)
2. □ identity-service  (3 min)
3. □ order-service     (3 min)
4. □ payment-service   (3 min)
5. □ delivery-service  (3 min)
6. □ inventory-service (3 min)
7. □ event-bus         (3 min)
8. □ ai-engine         (3 min)
```

**Time:** 30 min total

---

### T3.2 - Test Services Start
- [ ] **Status:** TODO
- **Urgency:** 🔴 CRITICAL

**Procedure:**
```bash
# 1. Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up -d
Start-Sleep -Seconds 10

# 2. Verify health
docker-compose -f docker-compose.dev.yml ps

# 3. Start ONE service
docker-compose -f docker-compose.dev.yml run api-gateway

# 4. In another terminal, test
curl http://localhost:4000/health

# 5. Check logs
docker logs nilelink-api-gateway-dev

# 6. If OK: move to next service
# 7. If ERROR: fix and retry
```

**Expected Results:**
```
✅ Service starts without errors
✅ Connects to PostgreSQL
✅ Connects to Redis
✅ /health endpoint responds
✅ Logs show "Server listening on port"
```

**Time:** 60 min total (8-10 min per service)

---

## ✅ Phase 4: Database Verification (30 min)

### V4.1 - Verify Database Schema
- [ ] **Status:** TODO
- **Urgency:** 🟡 HIGH

**Command:**
```bash
# Connect to database
docker exec nilelink-postgres psql -U nilelink -d nilelink -c "\dt"

# Should list tables:
# audit.logs
# tenants
# users
# businesses
# branches
# orders
# order_items
# products
# inventory
# payments
# etc.
```

**Count tables:**
```bash
docker exec nilelink-postgres psql -U nilelink -d nilelink -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"

# Should be >= 30 tables
```

**Time:** 10 min

---

### V4.2 - Test Sample Data Insert
- [ ] **Status:** TODO
- **Urgency:** 🟡 MEDIUM

**Insert test tenant:**
```sql
docker exec nilelink-postgres psql -U nilelink -d nilelink -c "
INSERT INTO tenants (id, name, domain, status) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Test Tenant', 'test.nilelink.app', 'active');
"
```

**Verify:**
```sql
docker exec nilelink-postgres psql -U nilelink -d nilelink -c "
SELECT * FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001';
"
```

**Time:** 10 min

---

### V4.3 - Verify Multi-Tenancy Works
- [ ] **Status:** TODO
- **Urgency:** 🟡 MEDIUM

**Test:**
```sql
-- Insert 2 tenants
INSERT INTO tenants VALUES (...);
INSERT INTO tenants VALUES (...);

-- Insert users for each tenant
INSERT INTO users (tenant_id, email, ...) VALUES (...);
INSERT INTO users (tenant_id, email, ...) VALUES (...);

-- Query by tenant
SELECT * FROM users WHERE tenant_id = 'tenant-1';
-- Should NOT include users from tenant-2
```

**Time:** 10 min

---

## ✅ Phase 5: Security Checks (30 min)

### S5.1 - Verify No Hardcoded Secrets
- [ ] **Status:** TODO
- **Urgency:** 🔴 CRITICAL

**Search for hardcoded secrets:**
```bash
# Search for common patterns
grep -r "password:" services/ packages/ --include="*.ts" --include="*.js"
grep -r "secret:" services/ packages/ --include="*.ts" --include="*.js"
grep -r "api_key" services/ packages/ --include="*.ts" --include="*.js"
grep -r "postgres://" services/ packages/ --include="*.ts" --include="*.js"

# Should return: 0 results
# All should use process.env
```

**Time:** 10 min

---

### S5.2 - Verify CORS Config
- [ ] **Status:** TODO
- **Urgency:** 🟡 HIGH

**Check:**
```bash
grep -r "CORS_ORIGIN" services/
grep -r "cors(" services/ --include="*.ts"

# Should use:
cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
})

# NOT wildcards in production
```

**Time:** 10 min

---

### S5.3 - Verify JWT Implementation
- [ ] **Status:** TODO
- **Urgency:** 🟡 HIGH

**Check:**
```bash
grep -r "JWT_SECRET" services/ --include="*.ts"
grep -r "jsonwebtoken" services/ --include="*.ts"

# Should verify tokens on protected routes
```

**Time:** 10 min

---

## ✅ Phase 6: Documentation (30 min)

### Doc6.1 - Update README with Production Info
- [ ] **Status:** TODO
- **Urgency:** 🟡 MEDIUM
- **Add:** Deployment instructions, what's changed, production checklist

**Time:** 20 min

---

### Doc6.2 - Create DEPLOYMENT_LOG.md
- [ ] **Status:** TODO
- **Urgency:** 🟡 LOW
- **Content:** Record what was fixed, issues found, test results

**Template:**
```markdown
# Deployment Log - December 17, 2025

## Phase 1: Configuration
- [x] Created .env file
- [x] Updated environment variables
- [x] Verified connections

## Phase 2: Docker
- [ ] Fixed WORKDIR issues
- [ ] Added health checks
- [ ] Added resource limits

## Phase 3: Build & Test
- [ ] Built all 8 services
- [ ] Tested service startup
- [ ] Verified logging

## Issues Found
1. ...

## Fixes Applied
1. ...

## Remaining Work
1. ...
```

**Time:** 10 min

---

## 📊 Summary Checklist

### Configuration
- [ ] C1.1 - .env file created
- [ ] C1.2 - Database URLs updated in all services
- [ ] C1.3 - Environment variables verified

### Docker Fixes
- [ ] D2.1 - WORKDIR fixed in all Dockerfiles
- [ ] D2.2 - Health checks added
- [ ] D2.3 - Resource limits added

### Build & Test
- [ ] T3.1 - All 8 services build successfully
- [ ] T3.2 - All services start and connect to DB

### Database
- [ ] V4.1 - Database schema verified
- [ ] V4.2 - Sample data inserts
- [ ] V4.3 - Multi-tenancy verified

### Security
- [ ] S5.1 - No hardcoded secrets
- [ ] S5.2 - CORS properly configured
- [ ] S5.3 - JWT properly implemented

### Documentation
- [ ] Doc6.1 - README updated
- [ ] Doc6.2 - Deployment log created

---

## 🏁 Final Checklist

**Before Calling Production-Ready:**

1. **All services running** ✅
2. **All health checks passing** ✅
3. **Database connected** ✅
4. **No hardcoded secrets** ✅
5. **HTTPS enabled** ✅
6. **Logging configured** ✅
7. **Monitoring alerts set** ✅
8. **Backups configured** ✅
9. **Rollback plan documented** ✅
10. **Team trained** ✅

---

**Time Tracking:**
- Phase 1: 30 min
- Phase 2: 1 hour
- Phase 3: 2 hours
- Phase 4: 30 min
- Phase 5: 30 min
- Phase 6: 30 min
- **Total: ~5 hours**

**Completion Target:** Today by 6 PM

---

**Status:** In Progress  
**Last Updated:** December 17, 2025  
**Next Review:** After Phase 1 completion
