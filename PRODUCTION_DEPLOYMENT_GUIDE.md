# NileLink Production Deployment Guide

**Last Updated:** December 17, 2025  
**Status:** Ready for deployment (with caveats)

---

## 🚀 Quick Deploy (60 minutes)

### Prerequisites
- ✅ Docker 24+ and Docker Compose 2.20+
- ✅ PostgreSQL 16 (or managed RDS)
- ✅ Redis 7 (or managed ElastiCache)
- ✅ SSL certificates
- ✅ All environment variables configured

### Step 1: Clone & Configure (5 min)
```bash
git clone https://github.com/theswan244/nilelink.git
cd nilelink

# Copy production environment
cp .env.example .env

# Edit with production values
# ⚠️ CRITICAL: Update all ChangeMe_ values
vim .env

# Verify database connection
docker-compose exec postgres psql -U nilelink -d nilelink -c "SELECT NOW();"
```

### Step 2: Build All Services (15 min)
```bash
# Sequential build (prevents RAM exhaustion on 4-CPU machines)
docker-compose build --no-parallel

# Or build specific service
docker-compose build api-gateway
```

### Step 3: Start Infrastructure (5 min)
```bash
# Start PostgreSQL and Redis
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d postgres redis

# Wait for healthy status
docker-compose ps

# Verify database
docker-compose exec postgres psql -U nilelink -d nilelink -c "\dt"
```

### Step 4: Run Database Migrations (5 min)
```bash
# Migrations are applied via init.sql on first startup
# Verify schema was created:
docker-compose exec postgres psql -U nilelink -d nilelink -c "\dt public.*"

# Should show tables: tenants, users, businesses, branches, orders, etc.
```

### Step 5: Start All Services (15 min)
```bash
# Start all backend services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Wait for services to be healthy
docker-compose ps

# Tail logs for any errors
docker-compose logs -f --tail 100
```

### Step 6: Verify Health (5 min)
```bash
# Check API Gateway
curl -H "Content-Type: application/json" http://localhost:4000/health

# Check each service
curl http://localhost:4001/health  # Identity
curl http://localhost:4002/health  # Event Bus
curl http://localhost:4003/health  # Inventory
curl http://localhost:4004/health  # Order
curl http://localhost:4006/health  # Payment
curl http://localhost:4007/health  # Delivery
curl http://localhost:4008/health  # AI Engine

# All should return: {"status": "ok", "service": "<name>"}
```

### Step 7: Setup Reverse Proxy (10 min)
```bash
# Use Nginx or Traefik to:
# 1. Terminate TLS/SSL
# 2. Route to 0.0.0.0:4000 (API Gateway)
# 3. Handle CORS headers
# 4. Implement rate limiting
# 5. Add security headers

# Example Nginx config (see below)
```

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] All `.env` variables reviewed and set
- [ ] Secrets stored in secure vault (not in repo)
- [ ] Database backups configured
- [ ] SSL certificates obtained
- [ ] Firewall rules configured
- [ ] Load balancer configured
- [ ] DNS entries updated
- [ ] CI/CD pipeline tested
- [ ] Rollback procedure documented
- [ ] Team trained on deployment

### Deployment Day
- [ ] Announce maintenance window
- [ ] Database backup taken
- [ ] Pull latest code: `git pull origin main`
- [ ] Run health checks in staging
- [ ] Scale down previous version (if applicable)
- [ ] Deploy new version
- [ ] Verify health checks pass
- [ ] Test critical user flows
- [ ] Monitor logs for errors
- [ ] Announce completion

### Post-Deployment
- [ ] All health checks passing ✅
- [ ] Error rates normal ✅
- [ ] Database queries responsive ✅
- [ ] Logs reviewed for warnings ✅
- [ ] Team notified ✅
- [ ] Document deployment details ✅
- [ ] Schedule performance review ✅

---

## 🏗️ Production Architecture

```
                      ┌─────────────────┐
                      │  Cloudflare CDN │
                      │  (DDoS, Cache)  │
                      └────────┬────────┘
                               │
                      ┌────────▼────────┐
                      │  Nginx/Traefik  │
                      │  Load Balancer  │
                      │  (TLS, CORS)    │
                      └────────┬────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
    ┌─────▼─────┐        ┌─────▼─────┐        ┌─────▼─────┐
    │  API GW   │        │  API GW   │        │  API GW   │
    │  (4000)   │        │  (4000)   │        │  (4000)   │
    └─────┬─────┘        └─────┬─────┘        └─────┬─────┘
          │                    │                    │
          │         ┌──────────┴──────────┐         │
          │         │                     │         │
    ┌─────▼──────┐  │  ┌────────────────┐ │  ┌──────▼─────┐
    │  Identity  │  │  │  Event Bus     │ │  │  Order Svc │
    │  Service   │  │  │  (Redis+Node)  │ │  │            │
    │ (4001)     │  │  │ (4002)         │ │  │ (4004)     │
    └─────┬──────┘  │  └────────────────┘ │  └──────┬─────┘
          │         │                     │         │
    ┌─────▼──────┐  │  ┌────────────────┐ │  ┌──────▼─────┐
    │  Inventory │  │  │  PostgreSQL    │ │  │  Payment   │
    │  Service   │  │  │  (Multi-tenant)│ │  │  Service   │
    │ (4003)     │  │  │                │ │  │ (4006)     │
    └────────────┘  │  └────────────────┘ │  └────────────┘
                    │                     │
                    │  ┌────────────────┐ │
                    │  │  Redis Cache   │ │
                    │  │                │ │
                    │  └────────────────┘ │
                    │                     │
                    └─────────────────────┘
```

---

## 🔒 Security Hardening

### 1. Environment Variables (Critical)
```bash
# ✅ DO THIS:
- Store in AWS Secrets Manager
- Use environment-specific configs
- Rotate secrets quarterly
- Never commit .env to Git

# ❌ DON'T DO THIS:
- Store in .env in repo
- Use weak passwords
- Share secrets over email
- Hardcode values in code
```

### 2. Database Security
```bash
# Change default password
POSTGRES_PASSWORD=GenerateRandomString32

# Enable SSL connections
POSTGRES_SSLMODE=require

# Create read-only user for backups
CREATE USER backup_user WITH PASSWORD 'SecureBackupPassword';
GRANT CONNECT ON DATABASE nilelink TO backup_user;
GRANT USAGE ON SCHEMA public TO backup_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO backup_user;
```

### 3. API Security
```bash
# Enable HTTPS everywhere
ENABLE_HTTPS=true

# Enforce CORS whitelist (no wildcard in prod)
CORS_ORIGIN=https://pos.nilelink.app,https://api.nilelink.app

# Require Authorization header
Authorization: Bearer <JWT_TOKEN>

# Rate limiting
100 requests per 15 minutes per IP

# Security headers (via Helmet)
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000
```

### 4. Secrets Management
```bash
# Option 1: AWS Secrets Manager
aws secretsmanager get-secret-value --secret-id nilelink/prod/.env

# Option 2: HashiCorp Vault
vault login
vault read secret/nilelink/prod

# Option 3: .env with strict permissions
chmod 600 .env
chown root:root .env
```

---

## 📊 Monitoring & Observability

### Application Health Checks
```bash
# Every service has /health endpoint
curl http://localhost:4000/health  # API Gateway
curl http://localhost:4001/health  # Identity Service
# ... etc

# Response format:
{
  "status": "ok",
  "service": "api-gateway",
  "timestamp": "2025-12-17T12:34:56Z",
  "uptime": 3600,
  "memory": {
    "rss": 134217728,
    "heapUsed": 67108864,
    "heapTotal": 134217728
  }
}
```

### Docker Container Monitoring
```bash
# Real-time stats
docker stats

# Per-container logs
docker logs -f nilelink-api-gateway
docker logs -f nilelink-postgres

# Inspect container
docker inspect nilelink-api-gateway

# Resource limits (add to docker-compose)
deploy:
  resources:
    limits:
      cpus: '1'
      memory: 512M
    reservations:
      cpus: '0.5'
      memory: 256M
```

### Key Metrics to Monitor
```
- Request latency (target: <200ms p95)
- Error rate (target: <0.1%)
- Database connection pool usage
- Redis hit rate (target: >95%)
- Memory usage per service (max 80%)
- CPU usage (max 70%)
- Disk I/O on database
- Network bandwidth
```

### Setup Monitoring Stack
```bash
# Option 1: Prometheus + Grafana
docker run -d -p 9090:9090 prom/prometheus
docker run -d -p 3000:3000 grafana/grafana

# Option 2: Datadog
DATADOG_API_KEY=xxx docker-compose up -d

# Option 3: New Relic
NEW_RELIC_LICENSE_KEY=xxx docker-compose up -d

# Option 4: Sentry (error tracking)
SENTRY_DSN=https://xxx@sentry.io/123456
```

---

## 🔄 Scaling Strategy

### Horizontal Scaling (Multiple Instances)

#### For Stateless Services (API Gateway, Identity, Order)
```yaml
# docker-compose.yml
services:
  api-gateway:
    deploy:
      replicas: 3  # Run 3 instances
    ports:
      - "4000:4000"
      - "4001:4000"
      - "4002:4000"
```

#### With Load Balancer
```nginx
upstream api_gateway {
    server api-gateway-1:4000;
    server api-gateway-2:4000;
    server api-gateway-3:4000;
}

server {
    listen 443 ssl;
    server_name api.nilelink.app;
    
    location /api {
        proxy_pass http://api_gateway;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Vertical Scaling (Bigger Machines)

```bash
# Increase resource limits in docker-compose
services:
  postgres:
    deploy:
      resources:
        limits:
          cpus: '4'
          memory: 16G
  
  redis:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 8G
```

### Database Scaling

```bash
# Option 1: AWS RDS (recommended)
POSTGRES_HOST=nilelink-prod.c9akciq32.us-east-1.rds.amazonaws.com
POSTGRES_PORT=5432

# Option 2: PostgreSQL Replication
- Primary (master) for writes
- Replicas for reads
- Use read replicas for dashboards

# Option 3: Connection Pooling (PgBouncer)
POSTGRES_URL=postgresql://user:pass@pgbouncer:5432/nilelink
```

### Redis Scaling

```bash
# Option 1: AWS ElastiCache (recommended)
REDIS_URL=redis://nilelink-cache.abc123.ng.0001.use1.cache.amazonaws.com:6379

# Option 2: Redis Cluster
REDIS_CLUSTER_MODE=true
REDIS_NODES=node1:6379,node2:6379,node3:6379

# Option 3: Redis Sentinel (high availability)
REDIS_SENTINEL_MASTER=nilelink-master
REDIS_SENTINEL_NODES=sentinel1:26379,sentinel2:26379
```

---

## 🔧 Troubleshooting Common Issues

### Issue 1: "Cannot connect to database"
```bash
# Check connection string
echo $POSTGRES_URL

# Check PostgreSQL is running
docker ps | grep postgres

# Test connection
docker exec nilelink-postgres psql -U nilelink -d nilelink -c "SELECT NOW();"

# Check network
docker network ls
docker network inspect nilelink-network
```

### Issue 2: "OOM Killed" (Out of Memory)
```bash
# Check memory usage
docker stats

# Add memory limits
# In docker-compose.yml:
deploy:
  resources:
    limits:
      memory: 512M

# Restart with limits
docker-compose up -d --force-recreate
```

### Issue 3: "Service timeout"
```bash
# Check service is healthy
curl http://service:port/health

# Check logs
docker logs nilelink-api-gateway -f

# Increase timeout
API_GATEWAY_TIMEOUT=60000  # 60 seconds
```

### Issue 4: "Database locked"
```bash
# Check active connections
SELECT * FROM pg_stat_activity;

# Kill long-running queries
SELECT pg_terminate_backend(pid) FROM pg_stat_activity 
WHERE state = 'active' AND query_start < NOW() - interval '1 hour';
```

### Issue 5: "Redis connection lost"
```bash
# Check Redis
docker exec nilelink-redis redis-cli ping

# Check connectivity
telnet localhost 6379

# Restart Redis
docker-compose restart redis
```

---

## 📈 Performance Tuning

### Database Optimization
```sql
-- Create indexes for common queries
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_products_category ON products(category_id);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM orders WHERE tenant_id = 'xxx';

-- Vacuum for cleanup
VACUUM ANALYZE;
```

### Node.js Optimization
```javascript
// 1. Enable clustering (multiple processes)
const cluster = require('cluster');
const os = require('os');

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  app.listen(PORT);
}

// 2. Connection pooling
const pool = new Pool({
  max: 20,
  idle_timeout: 30000,
  connect_timeout: 10000
});

// 3. Caching
const redis = new Redis(REDIS_URL);
app.use(async (req, res, next) => {
  const cached = await redis.get(req.url);
  if (cached) return res.json(JSON.parse(cached));
  next();
});
```

### Network Optimization
```bash
# Use keep-alive connections
HTTP_KEEP_ALIVE=true
HTTP_KEEP_ALIVE_TIMEOUT=65000

# Compress responses
GZIP_ENABLED=true
GZIP_LEVEL=6

# Cache static assets
CACHE_CONTROL=public, max-age=31536000

# Enable HTTP/2
HTTP2_ENABLED=true
```

---

## 🚨 Incident Response

### Service Down
```bash
# 1. Alert team
# 2. Check status
docker ps

# 3. View logs
docker logs nilelink-api-gateway -f --tail 100

# 4. Restart service
docker-compose restart api-gateway

# 5. Check health
curl http://localhost:4000/health

# 6. Update status page
```

### High CPU Usage
```bash
# 1. Check which process
docker stats

# 2. Check logs for errors
docker logs nilelink-api-gateway | grep ERROR

# 3. Scale horizontally
docker-compose up -d --scale api-gateway=3

# 4. Investigate queries
SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;
```

### High Memory Usage
```bash
# 1. Identify culprit
docker stats

# 2. Check for leaks
node --inspect=0.0.0.0:9229 app.js

# 3. Reduce pool size
POSTGRES_POOL_MAX=10

# 4. Restart service
docker-compose restart api-gateway
```

### Database Connection Pool Exhausted
```bash
# 1. Check connections
SELECT count(*) FROM pg_stat_activity;

# 2. Kill idle connections
SELECT pg_terminate_backend(pid) FROM pg_stat_activity 
WHERE state = 'idle' AND state_change < NOW() - INTERVAL '30 minutes';

# 3. Increase pool size
POSTGRES_POOL_MAX=30

# 4. Add PgBouncer for connection pooling
```

---

## 📚 Further Reading

- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [PostgreSQL Performance](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [Node.js Production Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [Kubernetes Migration](https://kubernetes.io/) (future)
- [Security Hardening](https://cheatsheetseries.owasp.org/)

---

**Deployment Documentation Complete**  
**Last Updated:** Dec 17, 2025  
**Next Review:** Before next major release
