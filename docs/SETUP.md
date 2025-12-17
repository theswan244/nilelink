# Setup Guide

This guide will walk you through setting up the NileLink ecosystem for local development.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0 ([Download](https://nodejs.org/))
- **pnpm** >= 8.0.0 ([Installation](https://pnpm.io/installation))
- **Docker** & **Docker Compose** ([Download](https://www.docker.com/products/docker-desktop))
- **Git** ([Download](https://git-scm.com/))

### Verify Installation

```bash
node --version    # Should be >= 20.0.0
pnpm --version    # Should be >= 8.0.0
docker --version  # Should be installed
docker-compose --version  # Should be installed
```

## Step 1: Clone Repository

```bash
git clone <repository-url>
cd nilelink
```

## Step 2: Install Dependencies

```bash
pnpm install
```

This will install all dependencies for the monorepo, including:
- Root dependencies
- All package dependencies
- All app dependencies
- All service dependencies

## Step 3: Environment Configuration

1. **Copy environment template**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file**
   
   For local development, the default values should work, but you can customize:
   ```env
   # Database
   POSTGRES_USER=nilelink
   POSTGRES_PASSWORD=nilelink_dev
   POSTGRES_DB=nilelink
   POSTGRES_PORT=5432
   
   # Redis
   REDIS_PORT=6379
   
   # API Gateway
   API_GATEWAY_PORT=4000
   
   # Event Bus
   EVENT_BUS_PORT=4001
   ```

## Step 4: Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
pnpm docker:up
```

This will:
- Start PostgreSQL container
- Start Redis container
- Initialize database schema
- Create necessary extensions

Verify services are running:
```bash
docker ps
```

You should see:
- `nilelink-postgres`
- `nilelink-redis`

## Step 5: Build Shared Packages

Build all shared packages first (they're dependencies for apps and services):

```bash
pnpm build
```

Or build packages individually:
```bash
pnpm --filter './packages/*' build
```

## Step 6: Start Development Servers

### Option 1: Start Everything

```bash
pnpm dev
```

This starts all apps and services in development mode.

### Option 2: Start Individually

**Start API Gateway:**
```bash
cd services/api-gateway
pnpm dev
```

**Start Event Bus:**
```bash
cd services/event-bus
pnpm dev
```

**Start POS App:**
```bash
cd apps/pos
pnpm dev
```

**Start Delivery App:**
```bash
cd apps/delivery
pnpm dev
```

**Start Supplier App:**
```bash
cd apps/supplier
pnpm dev
```

**Start Merchant App:**
```bash
cd apps/merchant
pnpm dev
```

## Step 7: Verify Setup

### Check Services

1. **API Gateway**: http://localhost:4000/health
   ```bash
   curl http://localhost:4000/health
   ```

2. **Event Bus**: Check logs for "Event Bus running"

3. **POS App**: http://localhost:3000

4. **Delivery App**: http://localhost:3001

5. **Supplier App**: http://localhost:3002

6. **Merchant App**: http://localhost:3003

### Check Database

```bash
docker exec -it nilelink-postgres psql -U nilelink -d nilelink
```

Run a test query:
```sql
SELECT version();
\q
```

### Check Redis

```bash
docker exec -it nilelink-redis redis-cli ping
```

Should return: `PONG`

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

1. **Find process using port:**
   ```bash
   # Windows
   netstat -ano | findstr :3000
   
   # macOS/Linux
   lsof -i :3000
   ```

2. **Kill process or change port in `.env`**

### Docker Issues

1. **Ensure Docker is running:**
   ```bash
   docker ps
   ```

2. **Restart Docker services:**
   ```bash
   pnpm docker:down
   pnpm docker:up
   ```

3. **Check Docker logs:**
   ```bash
   docker logs nilelink-postgres
   docker logs nilelink-redis
   ```

### Database Connection Issues

1. **Verify PostgreSQL is running:**
   ```bash
   docker ps | grep postgres
   ```

2. **Check connection string in `.env`**

3. **Test connection:**
   ```bash
   docker exec -it nilelink-postgres psql -U nilelink -d nilelink
   ```

### Package Build Issues

1. **Clean and rebuild:**
   ```bash
   pnpm clean
   pnpm install
   pnpm build
   ```

2. **Check TypeScript errors:**
   ```bash
   pnpm type-check
   ```

### Missing Dependencies

1. **Reinstall:**
   ```bash
   rm -rf node_modules
   pnpm install
   ```

## Development Workflow

### Making Changes

1. **Edit code** in your preferred editor
2. **Watch mode** will auto-reload (if using `pnpm dev`)
3. **Type check** before committing:
   ```bash
   pnpm type-check
   ```
4. **Lint** code:
   ```bash
   pnpm lint
   ```
5. **Format** code:
   ```bash
   pnpm format
   ```

### Adding Dependencies

**To a specific package/app/service:**
```bash
cd packages/shared
pnpm add <package-name>
```

**To root (dev dependencies):**
```bash
pnpm add -D -w <package-name>
```

### Running Tests

```bash
pnpm test
```

### Building for Production

```bash
pnpm build
```

## Next Steps

1. **Read Architecture Docs**: See `docs/ARCHITECTURE.md`
2. **Explore Codebase**: Start with `packages/types` for domain understanding
3. **Set Up IDE**: Configure TypeScript paths in your IDE
4. **Join Development**: Check contributing guidelines

## Production Setup

For production deployment, see `docs/DEPLOYMENT.md` (to be created).

## Getting Help

- Check documentation in `docs/`
- Review code comments
- Check GitHub issues
- Contact the team

