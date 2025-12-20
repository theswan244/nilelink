# Development Guide

## Quick Start

```bash
# Setup development environment
./scripts/setup.sh

# Start services
./dev.sh start

# View logs
./dev.sh logs
./dev.sh logs api-gateway

# Run tests
./dev.sh test          # Run all tests
./dev.sh test e2e      # Run end-to-end tests

# Format & lint
./dev.sh format        # Format code
./dev.sh lint          # Lint code

# Reset environment
./dev.sh reset-db      # Reset database only
./dev.sh reset-all     # Reset everything
```

## Development Workflow

### 1. Make Code Changes

Edit files in the service directories:
```
services/
├── api-gateway/src/
├── order-service/src/
├── inventory-service/src/
└── ...
```

### 2. Rebuild (if Docker images need updating)

```bash
./dev.sh rebuild
```

### 3. Restart Services

```bash
./dev.sh stop
./dev.sh start
```

### 4. Test Changes

```bash
./dev.sh logs service-name    # Watch logs
./dev.sh test                 # Run tests
./dev.sh test e2e            # Run end-to-end tests
```

### 5. Format & Commit

```bash
./dev.sh format               # Format code
./dev.sh lint                 # Check linting
git add -A && git commit -m "Feature: description"
```

## Code Quality

### ESLint Configuration
- Located: `.eslintrc.json`
- Run: `./dev.sh lint`
- Checks TypeScript syntax, best practices, unused variables

### Prettier Formatting
- Located: `.prettierrc`
- Run: `./dev.sh format`
- Enforces consistent code style

### Pre-commit Hooks
- Located: `.husky/pre-commit`
- Automatically runs linting & formatting before commit
- Prevents committing bad code

## Testing

### Unit Tests
```bash
pnpm test
```

### Integration Tests
```bash
pnpm test:integration
```

### End-to-End Tests
```bash
./dev.sh test e2e
```

Tests:
- Verify service startup
- Check API endpoints
- Test event propagation
- Validate database operations

## Environment Variables

### Development (.env.local)
```bash
NODE_ENV=development
POSTGRES_USER=nilelink
POSTGRES_PASSWORD=nilelink_dev
POSTGRES_DB=nilelink
REDIS_PASSWORD=redis_dev
JWT_SECRET=dev_secret_change_in_prod
ENCRYPTION_KEY=dev_key_change_in_prod_min32chars
WEB3_RPC_URL=http://localhost:8545
WEB3_CHAIN_ID=1
LOG_LEVEL=debug
```

### Production (.env.production)
- Use STRONG passwords (minimum 32 characters)
- Update all secrets before deployment
- Use environment-specific RPC URLs
- Never commit production secrets

## Docker Troubleshooting

### Service won't start
```bash
docker logs nilelink-service-name-dev
```

### Database connection failed
```bash
docker exec nilelink-postgres-dev psql -U nilelink -l
```

### Redis connection failed
```bash
docker exec nilelink-redis-dev redis-cli ping
```

### Clear everything and restart
```bash
./dev.sh reset-all
./dev.sh start
```

## Debugging

### Watch service logs in real-time
```bash
./dev.sh logs service-name
```

### Execute commands in container
```bash
docker exec nilelink-postgres-dev psql -U nilelink -d nilelink -c "SELECT * FROM audit.logs;"
```

### Access service shell
```bash
docker exec -it nilelink-api-gateway-dev sh
```

## Performance Tips

1. **Use named volumes** - Faster than bind mounts
2. **Build images once** - Reuse unless code changed
3. **Enable BuildKit** - `DOCKER_BUILDKIT=1 docker build`
4. **Limit logging** - Set `LOG_LEVEL=info` in production
5. **Use .dockerignore** - Exclude unnecessary files from builds

## Next Steps

1. Review [API_TESTING.md](../API_TESTING.md) for endpoint documentation
2. Check [ARCHITECTURE.md](../docs/ARCHITECTURE.md) for system design
3. See [PRODUCTION_DEPLOYMENT_GUIDE.md](../PRODUCTION_DEPLOYMENT_GUIDE.md) for deployment

## Support

For issues or questions:
1. Check docker logs: `./dev.sh logs`
2. Check service status: `./dev.sh status`
3. Review GitHub issues
4. Ask in development channel
