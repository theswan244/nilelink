FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/landing && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/landing/.next ./apps/landing/.next
COPY --from=builder /app/apps/landing/public ./apps/landing/public
COPY --from=builder /app/apps/landing/package.json ./apps/landing/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/landing

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD npm run healthcheck || exit 1

EXPOSE 3000

CMD ["pnpm", "start"]
