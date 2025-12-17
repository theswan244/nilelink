# Build script for NileLink microservices - Sequential builds to avoid Docker Desktop lease timeouts
# For Windows PowerShell

$ErrorActionPreference = "Stop"

# Services in dependency order
$Services = @(
    "postgres",
    "redis",
    "order-service",
    "inventory-service",
    "payment-service",
    "delivery-service",
    "identity-service",
    "event-bus",
    "ai-engine",
    "api-gateway"
)

# Disable BuildKit
$env:DOCKER_BUILDKIT = "0"
$env:COMPOSE_DOCKER_CLI_BUILD = "1"

Write-Host "Building NileLink services sequentially (no BuildKit)..." -ForegroundColor Green
Write-Host "This avoids Windows Docker Desktop lease timeout issues" -ForegroundColor Yellow
Write-Host ""

foreach ($service in $Services) {
    Write-Host "=== Building $service ===" -ForegroundColor Cyan
    docker-compose build --no-cache $service
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ $service built successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ $service build failed" -ForegroundColor Red
        exit 1
    }
    Write-Host ""
}

Write-Host "✓ All services built successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Start services with: docker-compose up -d" -ForegroundColor Cyan
