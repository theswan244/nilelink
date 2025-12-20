# NileLink Platform - API Testing Guide

## Overview
The platform is now fully operational with all 8 microservices running and communicating via Docker network.

## Service Endpoints

### Health Checks
```bash
# API Gateway
curl http://localhost:4000/health

# Identity Service
curl http://localhost:4001/health

# Event Bus (no health endpoint - check logs)
docker logs nilelink-event-bus-dev | grep "🚀"

# Order Service
curl http://localhost:4004/health

# Inventory Service
curl http://localhost:4005/health

# Payment Service
curl http://localhost:4006/health

# Delivery Service
curl http://localhost:4007/health

# AI Engine
curl http://localhost:4008/health
```

## Service Architecture

### 1. **API Gateway** (Port 4000)
- Entry point for all client requests
- Routes traffic to backend services via HTTP proxies
- Security: Rate limiting, CORS, Helmet headers
- Health: `GET /health`

### 2. **Identity Service** (Port 4001)
- JWT authentication & token validation
- User authentication & authorization
- Health: `GET /health`

### 3. **Event Bus** (Port 4002)
- Redis-based event pub/sub system
- Active subscriptions:
  - `pos.order.created`
  - `pos.order.completed`
  - `pos.payment.processed`
  - `inventory.stock.low`
  - `delivery.order.assigned`
  - `delivery.order.delivered`

### 4. **Order Service** (Port 4004)
- Order management & processing
- Event-driven architecture (listens to event-bus)
- Health: `GET /health`

### 5. **Inventory Service** (Port 4005)
- Stock management & tracking
- Event-driven (publishes `inventory.stock.low`)
- Health: `GET /health`

### 6. **Payment Service** (Port 4006)
- Payment processing
- Event-driven (consumes `pos.payment.processed`)
- Health: `GET /health`

### 7. **Delivery Service** (Port 4007)
- Delivery management & tracking
- Event-driven (consumes `delivery.order.assigned`)
- Health: `GET /health`

### 8. **AI Engine** (Port 4008)
- AI/ML features & recommendations
- Health: `GET /health`

## Data Layer

### PostgreSQL Database (Port 5432)
```bash
# Connect to database
docker exec -it nilelink-postgres-dev psql -U nilelink -d nilelink

# List tables
\dt

# View audit logs
SELECT * FROM audit.logs LIMIT 10;
```

### Redis Cache (Port 6379)
```bash
# Connect to Redis
docker exec -it nilelink-redis-dev redis-cli

# Check connected clients
INFO clients

# View subscriptions
PUBSUB CHANNELS
```

## Testing Workflows

### Example: Create Order (End-to-End)
1. **Authenticate** via Identity Service
2. **Create Order** via Order Service
3. **Event Bus** publishes `pos.order.created`
4. **Inventory Service** receives event & updates stock
5. **Payment Service** processes payment
6. **Delivery Service** gets assigned

### Check Event Flow
```bash
# Monitor event bus logs
docker logs -f nilelink-event-bus-dev | grep -E "📥|Published"

# Monitor order service logs
docker logs -f nilelink-order-service-dev

# Monitor inventory service logs
docker logs -f nilelink-inventory-service-dev
```

## Debugging

### View Container Logs
```bash
# Specific service
docker logs nilelink-api-gateway-dev

# Follow logs in real-time
docker logs -f nilelink-event-bus-dev

# Last N lines
docker logs --tail 50 nilelink-order-service-dev
```

### Check Service Network
```bash
# List networks
docker network ls

# Inspect network
docker network inspect nilelink_nilelink-network-dev

# Test inter-service connectivity
docker exec nilelink-api-gateway-dev curl http://event-bus:4002
```

### Environment Variables
All services have access to:
- `NODE_ENV=development`
- `POSTGRES_URL` - Database connection
- `REDIS_URL` - Redis connection
- `REDIS_PASSWORD` - Redis auth
- `EVENT_BUS_URL` - Event bus endpoint
- `JWT_SECRET` - Auth token secret
- `ENCRYPTION_KEY` - Data encryption
- `WEB3_RPC_URL` - Blockchain RPC (if Web3 features used)
- `WEB3_CHAIN_ID` - Blockchain chain ID
- `LOG_LEVEL=debug` - Logging verbosity

## Common Issues & Solutions

### Service Won't Start
```bash
# Check logs for error
docker logs nilelink-service-name-dev

# Restart service
docker compose -f docker-compose.dev.yml --profile services restart service-name
```

### Database Connection Failed
```bash
# Verify PostgreSQL is healthy
docker exec nilelink-postgres-dev pg_isready -U nilelink

# Check database exists
docker exec nilelink-postgres-dev psql -U nilelink -l
```

### Redis Connection Failed
```bash
# Verify Redis is running
docker exec nilelink-redis-dev redis-cli ping

# Check Redis password
docker exec nilelink-redis-dev redis-cli -a redis_dev ping
```

### Event Not Publishing
```bash
# Monitor Redis pub/sub
docker exec nilelink-redis-dev redis-cli PUBSUB CHANNELS

# Check event-bus logs
docker logs nilelink-event-bus-dev | tail -50
```

## Next Steps

1. **Test API endpoints** - Use Postman/curl to verify service responses
2. **Run integration tests** - Create test suite for order flow
3. **Set up monitoring** - Add Prometheus/Grafana metrics
4. **Enable health checks** - Once all endpoints validated, re-enable in docker-compose.dev.yml
5. **Deploy to staging** - Prepare production docker-compose.prod.yml
