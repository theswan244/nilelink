#!/bin/bash

# NileLink Database Seeding Script
# Populates the database with test data for development and testing

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-password}"
DB_NAME="${DB_NAME:-nilelink}"

echo -e "${YELLOW}NileLink Database Seeding${NC}"
echo "=================================="

# Function to execute SQL
execute_sql() {
  PGPASSWORD=$DB_PASSWORD psql \
    -h $DB_HOST \
    -p $DB_PORT \
    -U $DB_USER \
    -d $DB_NAME \
    -c "$1"
}

# Check if database is accessible
echo -e "${YELLOW}Checking database connectivity...${NC}"
if ! execute_sql "SELECT 1;" > /dev/null 2>&1; then
  echo -e "${RED}Error: Cannot connect to database${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Database connected${NC}"

# Seed users
echo -e "${YELLOW}Seeding users...${NC}"
execute_sql "
  INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES
  ('usr-001', 'admin@nilelink.io', 'Admin User', '\$2b\$10\$...', 'admin', NOW()),
  ('usr-002', 'customer1@example.com', 'Ahmed Hassan', '\$2b\$10\$...', 'customer', NOW()),
  ('usr-003', 'customer2@example.com', 'Fatima Mohamed', '\$2b\$10\$...', 'customer', NOW()),
  ('usr-004', 'supplier1@example.com', 'Mohamed Supply Co', '\$2b\$10\$...', 'supplier', NOW()),
  ('usr-005', 'owner@nilelink.io', 'Platform Owner', '\$2b\$10\$...', 'owner', NOW())
  ON CONFLICT (email) DO NOTHING;
"
echo -e "${GREEN}✓ Users seeded${NC}"

# Seed products
echo -e "${YELLOW}Seeding products...${NC}"
execute_sql "
  INSERT INTO products (id, name, description, price, stock, category, supplier_id, created_at) VALUES
  ('prd-001', 'Wireless Headphones', 'High-quality Bluetooth headphones with noise cancellation', 79.99, 150, 'electronics', 'usr-004', NOW()),
  ('prd-002', 'Phone Case', 'Durable protective phone case', 12.99, 500, 'accessories', 'usr-004', NOW()),
  ('prd-003', 'USB-C Cable', 'Fast charging USB-C cable', 8.99, 300, 'accessories', 'usr-004', NOW()),
  ('prd-004', 'Portable Speaker', 'Waterproof portable Bluetooth speaker', 49.99, 100, 'electronics', 'usr-004', NOW()),
  ('prd-005', 'Screen Protector', 'Tempered glass screen protector', 6.99, 1000, 'accessories', 'usr-004', NOW()),
  ('prd-006', 'Laptop Stand', 'Adjustable aluminum laptop stand', 34.99, 75, 'office', 'usr-004', NOW()),
  ('prd-007', 'USB Hub', '7-port USB 3.0 hub', 19.99, 200, 'electronics', 'usr-004', NOW()),
  ('prd-008', 'Phone Mount', 'Universal phone mount for car dashboard', 14.99, 250, 'accessories', 'usr-004', NOW())
  ON CONFLICT (id) DO NOTHING;
"
echo -e "${GREEN}✓ Products seeded${NC}"

# Seed orders
echo -e "${YELLOW}Seeding orders...${NC}"
execute_sql "
  INSERT INTO orders (id, user_id, status, total_amount, created_at, updated_at) VALUES
  ('ord-001', 'usr-002', 'pending', 99.97, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
  ('ord-002', 'usr-002', 'confirmed', 49.99, NOW() - INTERVAL '1 day', NOW() - INTERVAL '23 hours'),
  ('ord-003', 'usr-003', 'shipped', 159.96, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'),
  ('ord-004', 'usr-003', 'delivered', 29.98, NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days')
  ON CONFLICT (id) DO NOTHING;
"
echo -e "${GREEN}✓ Orders seeded${NC}"

# Seed order items
echo -e "${YELLOW}Seeding order items...${NC}"
execute_sql "
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  ('ord-001', 'prd-001', 1, 79.99),
  ('ord-001', 'prd-002', 2, 9.99),
  ('ord-002', 'prd-004', 1, 49.99),
  ('ord-003', 'prd-001', 1, 79.99),
  ('ord-003', 'prd-006', 1, 34.99),
  ('ord-003', 'prd-007', 1, 44.98),
  ('ord-004', 'prd-002', 2, 14.99)
  ON CONFLICT DO NOTHING;
"
echo -e "${GREEN}✓ Order items seeded${NC}"

# Seed inventory reservations
echo -e "${YELLOW}Seeding inventory reservations...${NC}"
execute_sql "
  INSERT INTO inventory_reservations (id, order_id, product_id, quantity, status, expires_at, created_at) VALUES
  ('res-001', 'ord-001', 'prd-001', 1, 'reserved', NOW() + INTERVAL '24 hours', NOW()),
  ('res-002', 'ord-001', 'prd-002', 2, 'reserved', NOW() + INTERVAL '24 hours', NOW()),
  ('res-003', 'ord-003', 'prd-001', 1, 'confirmed', NOW() + INTERVAL '48 hours', NOW()),
  ('res-004', 'ord-003', 'prd-006', 1, 'confirmed', NOW() + INTERVAL '48 hours', NOW())
  ON CONFLICT (id) DO NOTHING;
"
echo -e "${GREEN}✓ Inventory reservations seeded${NC}"

# Seed payments
echo -e "${YELLOW}Seeding payments...${NC}"
execute_sql "
  INSERT INTO payments (id, order_id, amount, currency, method, status, transaction_id, processed_at, created_at) VALUES
  ('pay-001', 'ord-001', 99.97, 'EGP', 'card', 'pending', 'txn-001', NULL, NOW()),
  ('pay-002', 'ord-002', 49.99, 'EGP', 'wallet', 'success', 'txn-002', NOW() - INTERVAL '23 hours', NOW() - INTERVAL '23 hours'),
  ('pay-003', 'ord-003', 159.96, 'EGP', 'bank_transfer', 'success', 'txn-003', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  ('pay-004', 'ord-004', 29.98, 'EGP', 'card', 'success', 'txn-004', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days')
  ON CONFLICT (id) DO NOTHING;
"
echo -e "${GREEN}✓ Payments seeded${NC}"

# Seed deliveries
echo -e "${YELLOW}Seeding deliveries...${NC}"
execute_sql "
  INSERT INTO deliveries (id, order_id, driver_id, status, estimated_delivery, actual_delivery, address, created_at, updated_at) VALUES
  ('del-001', 'ord-002', 'drv-001', 'in_transit', NOW() + INTERVAL '1 day', NULL, '123 Main St, Cairo, Egypt', NOW() - INTERVAL '23 hours', NOW()),
  ('del-002', 'ord-003', 'drv-002', 'delivered', NOW() - INTERVAL '1 day', NOW() - INTERVAL '3 hours', '456 Elm Ave, Giza, Egypt', NOW() - INTERVAL '2 days', NOW() - INTERVAL '3 hours'),
  ('del-003', 'ord-004', 'drv-001', 'delivered', NOW() - INTERVAL '3 days', NOW() - INTERVAL '5 days', '789 Oak Rd, Alex, Egypt', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days')
  ON CONFLICT (id) DO NOTHING;
"
echo -e "${GREEN}✓ Deliveries seeded${NC}"

# Seed loyalty points
echo -e "${YELLOW}Seeding loyalty points...${NC}"
execute_sql "
  INSERT INTO loyalty_points (user_id, points, balance, created_at, updated_at) VALUES
  ('usr-002', 500, 500, NOW(), NOW()),
  ('usr-003', 750, 750, NOW(), NOW()),
  ('usr-004', 1000, 1000, NOW(), NOW())
  ON CONFLICT (user_id) DO NOTHING;
"
echo -e "${GREEN}✓ Loyalty points seeded${NC}"

echo ""
echo -e "${GREEN}=================================="
echo "Database seeding completed successfully!"
echo "==================================${NC}"
echo ""
echo "Seeded data summary:"
echo "  - 5 users (admin, 2 customers, 1 supplier, 1 owner)"
echo "  - 8 products across 3 categories"
echo "  - 4 orders with various statuses"
echo "  - 7 order items"
echo "  - 4 inventory reservations"
echo "  - 4 payments"
echo "  - 3 deliveries"
echo "  - 3 loyalty point records"
echo ""
echo "Test credentials:"
echo "  Email: customer1@example.com"
echo "  Email: customer2@example.com"
echo "  Email: supplier1@example.com"
echo ""
