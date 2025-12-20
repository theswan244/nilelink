#!/bin/bash
set -e

# NileLink Development Scripts
# Common development tasks

case "$1" in

  # Start development environment
  start)
    echo "🚀 Starting NileLink development environment..."
    docker compose -f docker-compose.dev.yml --profile infra --profile services up -d
    echo "✅ Services started. Access API at http://localhost:4000"
    ;;

  # Stop development environment
  stop)
    echo "🛑 Stopping development environment..."
    docker compose -f docker-compose.dev.yml --profile infra --profile services down
    echo "✅ Services stopped"
    ;;

  # View service logs
  logs)
    if [ -z "$2" ]; then
      docker compose -f docker-compose.dev.yml logs -f
    else
      docker compose -f docker-compose.dev.yml logs -f "$2-dev"
    fi
    ;;

  # Run tests
  test)
    echo "🧪 Running tests..."
    if [ "$2" == "e2e" ]; then
      npx ts-node test/e2e.order-flow.test.ts
    else
      pnpm test
    fi
    ;;

  # Lint code
  lint)
    echo "📝 Linting code..."
    pnpm eslint . --ext .ts,.tsx
    ;;

  # Format code
  format)
    echo "✨ Formatting code..."
    pnpm prettier --write "**/*.{ts,tsx,json,md}"
    ;;

  # Rebuild Docker images
  rebuild)
    echo "🔨 Rebuilding Docker images..."
    docker compose build --no-cache
    ;;

  # Reset database
  reset-db)
    echo "⚠️  Resetting database..."
    docker compose -f docker-compose.dev.yml --profile infra down -v
    docker compose -f docker-compose.dev.yml --profile infra up -d
    sleep 5
    echo "✅ Database reset"
    ;;

  # Reset everything
  reset-all)
    echo "⚠️  Resetting everything..."
    docker compose -f docker-compose.dev.yml --profile infra --profile services down -v
    rm -rf node_modules pnpm-lock.yaml
    pnpm install
    docker compose build
    echo "✅ Full reset complete"
    ;;

  # Generate types
  generate-types)
    echo "📦 Generating TypeScript types..."
    pnpm run generate
    ;;

  # Seed test data
  seed)
    echo "🌱 Seeding test data..."
    docker exec nilelink-postgres-dev psql -U nilelink -d nilelink < infrastructure/db/seeds/test-data.sql
    echo "✅ Test data seeded"
    ;;

  # Show service status
  status)
    echo "📊 Service Status:"
    docker ps --format "table {{.Names}}\t{{.Status}}" | grep -E "dev|NAMES"
    ;;

  # Help
  *)
    echo "NileLink Development Commands"
    echo ""
    echo "Usage: ./dev.sh <command>"
    echo ""
    echo "Commands:"
    echo "  start           - Start development environment"
    echo "  stop            - Stop development environment"
    echo "  logs [service]  - View service logs"
    echo "  test [e2e]      - Run tests"
    echo "  lint            - Lint code with ESLint"
    echo "  format          - Format code with Prettier"
    echo "  rebuild         - Rebuild Docker images"
    echo "  reset-db        - Reset database"
    echo "  reset-all       - Reset everything (careful!)"
    echo "  status          - Show service status"
    echo "  seed            - Seed test data"
    echo "  generate-types  - Generate TypeScript types"
    echo ""
    echo "Examples:"
    echo "  ./dev.sh start"
    echo "  ./dev.sh logs event-bus"
    echo "  ./dev.sh test e2e"
    echo ""
    ;;

esac
