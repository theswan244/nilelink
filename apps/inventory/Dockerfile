FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/inventory && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/inventory/.next ./apps/inventory/.next
COPY --from=builder /app/apps/inventory/public ./apps/inventory/public
COPY --from=builder /app/apps/inventory/package.json ./apps/inventory/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/inventory

EXPOSE 3000

CMD ["pnpm", "start"]
