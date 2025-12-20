FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/delivery && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/delivery/.next ./apps/delivery/.next
COPY --from=builder /app/apps/delivery/public ./apps/delivery/public
COPY --from=builder /app/apps/delivery/package.json ./apps/delivery/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/delivery

EXPOSE 3000

CMD ["pnpm", "start"]
