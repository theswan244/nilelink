FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the customer app
RUN cd apps/customer && pnpm build

FROM node:18-alpine

WORKDIR /app

# Copy only necessary files from builder
COPY --from=builder /app/apps/customer/.next ./apps/customer/.next
COPY --from=builder /app/apps/customer/public ./apps/customer/public
COPY --from=builder /app/apps/customer/package.json ./apps/customer/

# Install production dependencies only
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

WORKDIR /app/apps/customer

EXPOSE 3000

CMD ["pnpm", "start"]
