# ============================================================================
# Builder stage
# ============================================================================
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

WORKDIR /app

# Copy workspace config
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY pnpm-lock.yaml* ./

# Fetch dependencies
RUN pnpm fetch --prod

# Install dependencies
RUN pnpm install --frozen-lockfile --offline

# Copy source
COPY packages ./packages
COPY services/inventory-service ./services/inventory-service

# Build shared packages in correct order
RUN pnpm --filter './packages/types' build && \
    pnpm --filter './packages/config' build && \
    pnpm --filter './packages/shared' build && \
    pnpm --filter './packages/db' build && \
    pnpm --filter './packages/ui' build && \
    pnpm --filter './packages/offline' build && \
    pnpm --filter './packages/web3' build

# Build service
RUN pnpm --filter '@nilelink/inventory-service' build

# ============================================================================
# Runtime stage
# ============================================================================
FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

WORKDIR /app

# Copy workspace config
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY pnpm-lock.yaml* ./

# Install prod dependencies only
RUN pnpm fetch --prod && pnpm install --frozen-lockfile --offline --prod

# Copy dist
COPY --from=builder /app/dist ./dist

WORKDIR /app/services/inventory-service

EXPOSE 4003

CMD ["node", "../../dist/services/inventory-service/src/index.js"]
