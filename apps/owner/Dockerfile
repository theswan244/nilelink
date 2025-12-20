FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY . .

RUN cd apps/owner && pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/owner/.next ./apps/owner/.next
COPY --from=builder /app/apps/owner/public ./apps/owner/public
COPY --from=builder /app/apps/owner/package.json ./apps/owner/

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/owner

EXPOSE 3000

CMD ["pnpm", "start"]
