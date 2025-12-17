# NileLink Project Structure

Complete directory structure of the NileLink ecosystem.

```
nilelink/
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore rules
├── .dockerignore                # Docker ignore rules
├── .eslintrc.json               # ESLint configuration
├── .prettierrc.json             # Prettier configuration
├── .nvmrc                       # Node.js version
├── docker-compose.yml           # Docker Compose configuration
├── docker-compose.prod.yml      # Production overrides
├── package.json                 # Root package.json
├── pnpm-workspace.yaml          # pnpm workspace configuration
├── tsconfig.json                # Root TypeScript configuration
├── README.md                    # Main documentation
├── PROJECT_STRUCTURE.md         # This file
│
├── apps/                        # Frontend Applications
│   ├── pos/                     # Point of Sale System
│   │   ├── src/
│   │   │   └── app/
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       └── globals.css
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   └── postcss.config.js
│   │
│   ├── delivery/                # Delivery Management
│   │   ├── src/
│   │   │   └── app/
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       └── globals.css
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   └── postcss.config.js
│   │
│   ├── supplier/                # Supplier Portal
│   │   ├── src/
│   │   │   └── app/
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       └── globals.css
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   └── postcss.config.js
│   │
│   ├── merchant/                # Merchant Portal
│   │   ├── src/
│   │   │   └── app/
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       └── globals.css
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   └── postcss.config.js
│   │
│   └── customer/                # Customer Portal (Future)
│       └── (placeholder)
│
├── services/                    # Backend Services
│   ├── api-gateway/             # API Gateway Service
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   └── event-bus/               # Event Bus Service
│       ├── src/
│       │   └── index.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile
│
├── packages/                    # Shared Packages
│   ├── types/                   # TypeScript Type Definitions
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── domain/
│   │   │   │   └── index.ts
│   │   │   ├── api/
│   │   │   │   └── index.ts
│   │   │   ├── events/
│   │   │   │   └── index.ts
│   │   │   ├── auth/
│   │   │   │   └── index.ts
│   │   │   └── web3/
│   │   │       └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── config/                  # Configuration Management
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── shared/                  # Shared Utilities
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── utils/
│   │   │   │   └── index.ts
│   │   │   ├── errors/
│   │   │   │   └── index.ts
│   │   │   ├── validation/
│   │   │   │   └── index.ts
│   │   │   └── constants/
│   │   │       └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── web3/                    # Web3 Abstractions
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── identity/
│   │   │   │   └── index.ts
│   │   │   ├── payment/
│   │   │   │   └── index.ts
│   │   │   ├── ipfs/
│   │   │   │   └── index.ts
│   │   │   └── events/
│   │   │       └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── db/                      # Database Client
│       ├── src/
│       │   ├── index.ts
│       │   ├── client.ts
│       │   └── migrations/
│       │       └── index.ts
│       ├── package.json
│       └── tsconfig.json
│
├── infrastructure/              # Infrastructure as Code
│   └── db/
│       └── init.sql             # Database initialization
│
└── docs/                        # Documentation
    ├── ARCHITECTURE.md          # Architecture documentation
    ├── SETUP.md                 # Setup guide
    └── WEB3.md                  # Web3 integration guide
```

## Key Directories

### `apps/`
Frontend applications built with Next.js 14 (App Router). Each app is independent and can be deployed separately.

### `services/`
Backend services built with Node.js and Express. Services communicate via the event bus.

### `packages/`
Shared packages used across apps and services:
- **types**: Type definitions
- **config**: Configuration management
- **shared**: Utilities and helpers
- **web3**: Web3 abstractions
- **db**: Database client

### `infrastructure/`
Infrastructure configuration files, database scripts, and deployment configurations.

### `docs/`
Comprehensive documentation for the project.

## Port Assignments

- **3000**: POS App
- **3001**: Delivery App
- **3002**: Supplier App
- **3003**: Merchant App
- **4000**: API Gateway
- **4001**: Event Bus
- **5432**: PostgreSQL
- **6379**: Redis

## Naming Conventions

- **Files**: kebab-case (e.g., `api-gateway.ts`)
- **Directories**: kebab-case (e.g., `api-gateway/`)
- **Packages**: `@nilelink/<name>` (e.g., `@nilelink/types`)
- **Types**: PascalCase (e.g., `User`, `OrderStatus`)
- **Functions**: camelCase (e.g., `getUserById`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_PAGE_SIZE`)

## Adding New Components

### New App
1. Create directory in `apps/`
2. Initialize Next.js
3. Configure to use shared packages
4. Add to workspace

### New Service
1. Create directory in `services/`
2. Set up Node.js service
3. Add Dockerfile
4. Update docker-compose.yml

### New Package
1. Create directory in `packages/`
2. Add package.json
3. Add tsconfig.json
4. Update root tsconfig.json paths

