# Environment Setup Guide

## Quick Setup (Codespaces Default)

### For GitHub Codespaces (✅ Recommended - Zero Cost)

The `.env.codespaces` file is already configured for you:

```bash
# No setup needed!
# Just run:
pnpm install && pnpm dev
```

**What's already configured:**
- ✅ Database: PostgreSQL (localhost:5432)
- ✅ Cache: Redis (localhost:6379)
- ✅ API URL: https://api.nilelink.app (via Cloudflare)
- ✅ App URLs: pos.nilelink.app, customer.nilelink.app, etc.
- ✅ Secrets: Development values (safe for early access)
- ✅ Logging: Console output

**The `.env.codespaces` file:**
```bash
source .env.codespaces  # Load it (optional, pnpm dev loads it automatically)
```

---

## Advanced Setup

### Option 1: Use Custom Environment

If you want different settings:

```bash
# Copy the template
cp .env.codespaces .env.local

# Edit with your values
nano .env.local

# Run with custom env
ENVIRONMENT=local pnpm dev
```

### Option 2: Production Setup (Future VPS)

When deploying to a VPS:

```bash
# Copy production template
cp .env.production.example .env.production

# Edit with YOUR secrets (never commit!)
nano .env.production

# Set secrets
export DB_PASSWORD=your_secure_password
export JWT_SECRET=your_random_secret
export ENCRYPTION_KEY=your_random_key

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

---

## Environment Files Reference

### Files You'll See

| File | Purpose | Commit? | Usage |
|------|---------|---------|-------|
| `.env.codespaces` | Codespaces defaults | ✅ Yes | Current (early access) |
| `.env.example` | Template (old) | ✅ Yes | Reference only |
| `.env.local` | Your local overrides | ❌ No | Development customization |
| `.env.production.example` | Prod template | ✅ Yes | Future (VPS) |
| `.env.production` | Prod secrets | ❌ No | Never commit! |
| `.env.docker` | Docker internal | ✅ Yes | Reference |

---

## Key Variables Explained

### Deployment Mode
```bash
DEPLOYMENT_ENV=codespaces    # Current (GitHub Codespaces)
NODE_ENV=development         # Always development for Codespaces
```

### Database
```bash
DB_HOST=postgres             # Docker service name
DB_PORT=5432                 # Standard PostgreSQL port
DB_USER=postgres             # Default user
DB_PASSWORD=postgres         # Dev password (not for production!)
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/nilelink
```

### Redis
```bash
REDIS_HOST=redis             # Docker service name
REDIS_PORT=6379              # Standard Redis port
REDIS_PASSWORD=redis         # Dev password
```

### URLs
```bash
# These work because of Cloudflare redirects
NEXT_PUBLIC_API_URL=https://api.nilelink.app
NEXT_PUBLIC_POS_URL=https://pos.nilelink.app
NEXT_PUBLIC_CUSTOMER_URL=https://customer.nilelink.app
# ... and so on
```

### Secrets
```bash
# Development values - NOT for production
JWT_SECRET=codespaces-dev-jwt-secret-change-in-production-12345
ENCRYPTION_KEY=codespaces-dev-encryption-key-change-in-production-12345
SESSION_SECRET=codespaces-dev-session-secret-change-in-production-12345
```

---

## Changing Configuration

### Temporarily Override a Variable

```bash
# Run with custom database host
DB_HOST=my-remote-db pnpm dev

# Run with custom API URL
NEXT_PUBLIC_API_URL=http://localhost:4000 pnpm dev
```

### Permanently Change for Session

```bash
# Load custom environment
source .env.local

# Then run
pnpm dev
```

### Change Default Environment

```bash
# Edit docker-compose.dev.yml
# Change env_file from .env.codespaces to .env.local
nano docker-compose.dev.yml
```

---

## Common Scenarios

### "I want to use a remote database"
```bash
# Edit .env.local
DB_HOST=my-remote-db.example.com
DB_PASSWORD=remote_password

# Run
source .env.local && pnpm dev
```

### "I want different API URL"
```bash
# Edit .env.local
NEXT_PUBLIC_API_URL=http://my-api.example.com

# Run
source .env.local && pnpm dev
```

### "I'm ready for production"
```bash
# Restore production guide
cp .archived/PRODUCTION_SETUP.md.archive PRODUCTION_SETUP.md

# Setup production environment
cp .env.production.example .env.production
nano .env.production  # Add real secrets!

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

---

## Security Notes

### ✅ Safe (Development)
- `.env.codespaces` - Has development values
- `.env.example` - Template only, no secrets
- `.env.production.example` - Template only, no secrets

### ❌ Never Commit
- `.env.production` - Contains real secrets
- `.env.local` - Your personal overrides
- Any file with real passwords/keys

### ✅ In .gitignore
```bash
.env.production
.env.*.local
.env.local
```

---

## Troubleshooting

### Services won't start
```bash
# Check env vars are loaded
echo $DB_HOST

# Should print: postgres
```

### API connection errors
```bash
# Check NEXT_PUBLIC_API_URL
echo $NEXT_PUBLIC_API_URL

# Should be: https://api.nilelink.app (Codespaces)
# or: http://api-gateway:4000 (internal Docker)
```

### Database won't connect
```bash
# Verify database is running
docker ps | grep postgres

# Check credentials match .env
source .env.codespaces
echo $DB_PASSWORD
```

---

**Default**: `.env.codespaces` (automatic)  
**Current Use**: GitHub Codespaces (early access)  
**Future Use**: `.env.production` (VPS deployment)
