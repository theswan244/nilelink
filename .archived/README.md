# Archived Files - Future Production Deployment

This directory contains files archived for **future production deployment** on a VPS.

## Current Status
- ✅ **Early Access**: Using GitHub Codespaces + Cloudflare redirects (zero cost)
- ❌ **NOT YET**: VPS-based production deployment

## Archived Files

### 1. `PRODUCTION_SETUP.md.archive`
Complete guide for setting up NileLink on a paid VPS with:
- Azure VM, DigitalOcean, or similar
- Cloudflare DNS wildcard configuration
- Nginx reverse proxy setup
- Docker deployment to VPS
- Monitoring and operations

**When to use**: When ready to migrate from Codespaces to a VPS

### 2. `DEPLOYMENT_CHECKLIST.md.archive`
Production deployment checklist covering:
- Pre-deployment infrastructure setup
- Server configuration
- SSL/TLS and DNS setup
- Service deployment
- Post-deployment verification

**When to use**: As a step-by-step guide for VPS deployment

### 3. `setup.sh.archive`
Server bootstrap script for:
- System prerequisites check
- Docker installation
- Environment configuration
- Initial deployment

**When to use**: During VPS server initialization

### 4. `verify-domain-setup.sh.archive`
Domain verification script for:
- DNS resolution testing
- Service health checks
- Configuration validation

**When to use**: To verify VPS setup is complete

## Quick Migration Path (When Ready)

```bash
# 1. Restore archived files when deploying to VPS
cp .archived/PRODUCTION_SETUP.md.archive PRODUCTION_SETUP.md
cp .archived/setup.sh.archive scripts/setup.sh
chmod +x scripts/setup.sh

# 2. Use docker-compose.prod.yml (currently marked for future use)
docker-compose -f docker-compose.prod.yml up -d

# 3. Follow the production setup guide
./scripts/setup.sh
```

## Why Archived?

These files assume:
- Access to a paid VPS or cloud VM
- Direct server administration
- Domain DNS configuration
- System-level configuration

**Codespaces early-access doesn't need these**, so they were archived to keep the main repository clean and focused on the current zero-cost deployment model.

## Current Architecture (Early Access)

```
User → Cloudflare → Codespaces (free)
  ↓
  All subdomains redirected via Cloudflare
  ↓
  GitHub Codespaces public URL
  ↓
  Services running in containers
```

## Future Architecture (VPS)

```
User → Cloudflare → VPS Server (paid)
  ↓
  Nginx reverse proxy
  ↓
  Docker containers
  ↓
  All services
```

---

**Last Updated**: December 20, 2024
**Status**: Ready for future production use
