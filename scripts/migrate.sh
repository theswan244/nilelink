#!/bin/bash

# NileLink Database Migration Runner
# Executes pending database migrations in the correct order

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-password}"
DB_NAME="${DB_NAME:-nilelink}"
MIGRATIONS_DIR="${MIGRATIONS_DIR:-./infrastructure/db/migrations}"

echo -e "${BLUE}NileLink Database Migration Runner${NC}"
echo "===================================="

# Function to execute SQL
execute_sql() {
  PGPASSWORD=$DB_PASSWORD psql \
    -h $DB_HOST \
    -p $DB_PORT \
    -U $DB_USER \
    -d $DB_NAME \
    -c "$1"
}

# Function to execute SQL file
execute_sql_file() {
  PGPASSWORD=$DB_PASSWORD psql \
    -h $DB_HOST \
    -p $DB_PORT \
    -U $DB_USER \
    -d $DB_NAME \
    -f "$1"
}

# Check if database is accessible
echo -e "${YELLOW}Checking database connectivity...${NC}"
if ! execute_sql "SELECT 1;" > /dev/null 2>&1; then
  echo -e "${RED}Error: Cannot connect to database${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Database connected${NC}"

# Create migrations table if not exists
echo -e "${YELLOW}Initializing migrations table...${NC}"
execute_sql "
  CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    version VARCHAR(255) UNIQUE NOT NULL,
    description VARCHAR(255) NOT NULL,
    installed_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
"
echo -e "${GREEN}✓ Migrations table ready${NC}"

# Check if migrations directory exists
if [ ! -d "$MIGRATIONS_DIR" ]; then
  echo -e "${YELLOW}Creating migrations directory...${NC}"
  mkdir -p "$MIGRATIONS_DIR"
  echo -e "${GREEN}✓ Migrations directory created${NC}"
fi

# List pending migrations
echo ""
echo -e "${YELLOW}Checking for pending migrations...${NC}"
PENDING_COUNT=0
EXECUTED_COUNT=0

for migration_file in $(ls -1 "$MIGRATIONS_DIR"/*.sql 2>/dev/null | sort); do
  migration_name=$(basename "$migration_file")
  
  # Check if migration was already executed
  if execute_sql "SELECT 1 FROM schema_migrations WHERE version = '$migration_name';" > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} $migration_name (already executed)"
    EXECUTED_COUNT=$((EXECUTED_COUNT + 1))
  else
    echo -e "${YELLOW}○${NC} $migration_name (pending)"
    PENDING_COUNT=$((PENDING_COUNT + 1))
  fi
done

if [ $PENDING_COUNT -eq 0 ]; then
  echo ""
  echo -e "${GREEN}All migrations are up to date!${NC}"
  echo "Executed: $EXECUTED_COUNT migrations"
  exit 0
fi

# Ask for confirmation before running migrations
echo ""
echo -e "${YELLOW}Found $PENDING_COUNT pending migration(s)${NC}"
read -p "Do you want to execute pending migrations? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo -e "${RED}Migration execution cancelled${NC}"
  exit 1
fi

# Execute pending migrations
echo ""
echo -e "${YELLOW}Executing pending migrations...${NC}"
for migration_file in $(ls -1 "$MIGRATIONS_DIR"/*.sql 2>/dev/null | sort); do
  migration_name=$(basename "$migration_file")
  
  # Check if migration was already executed
  if ! execute_sql "SELECT 1 FROM schema_migrations WHERE version = '$migration_name';" > /dev/null 2>&1; then
    echo -e "${BLUE}→${NC} Executing $migration_name..."
    
    # Execute migration file
    if execute_sql_file "$migration_file"; then
      # Record migration in schema_migrations table
      execute_sql "
        INSERT INTO schema_migrations (version, description)
        VALUES ('$migration_name', '$migration_name')
      "
      echo -e "${GREEN}✓${NC} $migration_name executed successfully"
    else
      echo -e "${RED}✗${NC} $migration_name failed"
      exit 1
    fi
  fi
done

echo ""
echo -e "${GREEN}===================================="
echo "All pending migrations executed!"
echo "====================================${NC}"

# Show migration summary
execute_sql "
  SELECT version, description, installed_on
  FROM schema_migrations
  ORDER BY installed_on DESC
  LIMIT 5;
"
