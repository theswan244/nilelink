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
COPY apps/pos ./apps/pos

# Build shared packages in correct order
RUN pnpm --filter './packages/types' build && \
    pnpm --filter './packages/config' build && \
    pnpm --filter './packages/shared' build && \
    pnpm --filter './packages/db' build && \
    pnpm --filter './packages/ui' build && \
    pnpm --filter './packages/offline' build && \
    pnpm --filter './packages/web3' build

# Build POS app
RUN pnpm --filter '@nilelink/pos' build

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

WORKDIR /app/apps/pos

EXPOSE 3000

CMD ["pnpm", "start"]