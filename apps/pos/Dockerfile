FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/pos && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/pos/.next ./apps/pos/.next
COPY --from=builder /app/apps/pos/public ./apps/pos/public
COPY --from=builder /app/apps/pos/package.json ./apps/pos/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/pos

EXPOSE 3000

CMD ["pnpm", "start"]
