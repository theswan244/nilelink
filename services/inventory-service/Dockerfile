# ============================================================================
# Builder stage
# ============================================================================
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

WORKDIR /app

# Copy workspace config FIRST
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY pnpm-lock.yaml* ./

# Copy packages and service BEFORE install
COPY packages ./packages
COPY services/inventory-service ./services/inventory-service

# Install all dependencies (including dev for build)
RUN pnpm install --frozen-lockfile

# Build shared packages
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

# Copy ENTIRE built app from builder (preserves all symlinks)
COPY --from=builder /app ./

EXPOSE 4003

CMD ["node", "services/inventory-service/dist/services/inventory-service/src/index.js"]
