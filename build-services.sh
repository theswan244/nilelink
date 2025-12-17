#!/bin/bash
# Build script for NileLink microservices - Sequential builds to avoid Docker Desktop lease timeouts

set -e

# Services in dependency order
SERVICES=(
  "postgres"
  "redis"
  "order-service"
  "inventory-service"
  "payment-service"
  "delivery-service"
  "identity-service"
  "event-bus"
  "ai-engine"
  "api-gateway"
)

# Disable BuildKit
export DOCKER_BUILDKIT=0
export COMPOSE_DOCKER_CLI_BUILD=1

echo "Building NileLink services sequentially (no BuildKit)..."
echo "This avoids Windows Docker Desktop lease timeout issues"
echo ""

for service in "${SERVICES[@]}"; do
  echo "=== Building $service ==="
  docker-compose build --no-cache "$service"
  echo "✓ $service built successfully"
  echo ""
done

echo "✓ All services built successfully!"
echo ""
echo "Start services with: docker-compose up -d"
