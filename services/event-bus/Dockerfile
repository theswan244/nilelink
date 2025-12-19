# ============================================================================
# Builder stage
# ============================================================================
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

WORKDIR /app

# Copy workspace config FIRST
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY pnpm-lock.yaml* ./

# Copy packages and service BEFORE install so pnpm sees workspace
COPY packages ./packages
COPY services/event-bus ./services/event-bus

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
RUN pnpm --filter '@nilelink/event-bus' build

# ============================================================================
# Runtime stage
# ============================================================================
FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

WORKDIR /app

# Copy ENTIRE built app from builder (preserves all symlinks and structure)
COPY --from=builder /app ./

EXPOSE 4002

CMD ["node", "services/event-bus/dist/services/event-bus/src/index.js"]
