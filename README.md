# NileLink

Enterprise-grade ecosystem for POS, Delivery, Supplier, Merchant, and Customer systems.

## 🏗️ Architecture

NileLink is built as a **monorepo** using pnpm workspaces, following a modular, scalable architecture designed to support millions of users.

### Structure

```
nilelink/
├── apps/                    # Frontend applications (Next.js)
│   ├── pos/                # Point of Sale system (port 3000)
│   ├── delivery/           # Delivery management (port 3001)
│   ├── supplier/           # Supplier portal (port 3002)
│   ├── merchant/           # Merchant portal (port 3003)
│   └── customer/           # Customer portal (future)
├── services/               # Backend services (Node.js)
│   ├── api-gateway/        # API Gateway (port 4000)
│   └── event-bus/          # Event-driven communication (port 4001)
├── packages/               # Shared packages
│   ├── types/              # TypeScript type definitions
│   ├── config/             # Configuration management
│   ├── shared/             # Shared utilities
│   ├── web3/               # Web3 abstractions
│   └── db/                 # Database client
└── infrastructure/         # Infrastructure as code
    └── db/                 # Database initialization scripts
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose
- PostgreSQL 16+ (or use Docker)
- Redis 7+ (or use Docker)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nilelink
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start infrastructure services**
   ```bash
   pnpm docker:up
   ```

5. **Build packages**
   ```bash
   pnpm build
   ```

6. **Start development servers**
   ```bash
   pnpm dev
   ```

### Access Points

**Frontend Apps:**
- **POS**: http://localhost:3000
- **Delivery**: http://localhost:3001
- **Supplier**: http://localhost:3002
- **Inventory OS**: http://localhost:3004
- **Owner Super App**: http://localhost:3005
- **Customer Super App**: http://localhost:3006

**Backend Services:**
- **API Gateway**: http://localhost:4000
- **Event Bus**: http://localhost:4001
- **AI Engine**: http://localhost:4002

## 📦 Packages

### `@nilelink/types`
Shared TypeScript type definitions for the entire ecosystem.

### `@nilelink/config`
Centralized configuration management with environment variable support.

### `@nilelink/shared`
Shared utilities, error classes, validation functions, and constants.

### `@nilelink/web3`
Web3 abstraction layer for:
- Wallet identity management
- Crypto payments
- IPFS integration
- Smart contract events

### `@nilelink/db`
Database client and migration utilities.

## 🏛️ Architecture Principles

### 1. **Monorepo Structure**
- Single repository for all apps and services
- Shared packages for code reuse
- Consistent tooling and dependencies

### 2. **Event-Driven Communication**
- Services communicate via events
- Redis-based event bus
- Decoupled, scalable architecture

### 3. **Multi-Tenancy**
- Tenant isolation at the database level
- Role-based access control (RBAC)
- Configurable per-tenant settings

### 4. **Web3 Ready**
- Abstract identity layer (works with or without Web3)
- Abstract payment layer
- Event logs suitable for blockchain sync
- IPFS integration ready

### 5. **Security First**
- Zero trust architecture
- Environment isolation
- Audit logging
- Secrets management ready

### 6. **Offline-First Support**
- Service workers ready
- Local storage strategies
- Sync mechanisms

### 7. **RTL Support**
- First-class Arabic RTL support
- Locale-aware formatting
- Bi-directional text handling

## 🔧 Development

### Available Scripts

```bash
# Development
pnpm dev                    # Start all apps and services in dev mode

# Building
pnpm build                  # Build all packages, apps, and services

# Code Quality
pnpm lint                   # Lint all packages
pnpm type-check            # Type check all packages
pnpm format                # Format code with Prettier
pnpm format:check          # Check code formatting

# Docker
pnpm docker:up             # Start Docker services
pnpm docker:down           # Stop Docker services
pnpm docker:build          # Build Docker images

# Cleanup
pnpm clean                 # Remove all build artifacts and node_modules
```

### Adding a New Package

1. Create directory in `packages/`
2. Add `package.json` with workspace dependencies
3. Add `tsconfig.json` extending root config
4. Update root `tsconfig.json` paths if needed

### Adding a New App

1. Create directory in `apps/`
2. Initialize Next.js app
3. Configure to use shared packages
4. Add to workspace

### Adding a New Service

1. Create directory in `services/`
2. Set up Node.js service structure
3. Add Dockerfile
4. Update docker-compose.yml

## 🌐 Domains

- **pos.nilelink.app** - Point of Sale system
- **inventory.nilelink.app** - Inventory OS
- **supplier.nilelink.app** - Supplier & Procurement system
- **delivery.nilelink.app** - Delivery management
- **owner.nilelink.app** - Owner Super App
- **customer.nilelink.app** - Customer Super App

## 🔐 Security

- All secrets should be in environment variables
- Never commit `.env` files
- Use strong JWT secrets in production
- Enable SSL/TLS in production
- Regular security audits recommended

## 📊 Database

PostgreSQL is used as the primary database with:
- Multi-tenant schema support
- Audit logging
- Extensions: uuid-ossp, pg_trgm, btree_gin

## 🚢 Production Deployment

1. Set production environment variables
2. Build all packages and apps: `pnpm build`
3. Use production Docker compose: `docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d`
4. Run database migrations
5. Set up reverse proxy (nginx/traefik)
6. Configure SSL certificates
7. Set up monitoring and logging

## 📝 License

[Your License Here]

## 🤝 Contributing

[Your Contributing Guidelines Here]

