FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/supplier && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/supplier/.next ./apps/supplier/.next
COPY --from=builder /app/apps/supplier/public ./apps/supplier/public
COPY --from=builder /app/apps/supplier/package.json ./apps/supplier/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/supplier

EXPOSE 3000

CMD ["pnpm", "start"]
