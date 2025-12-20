-- Migration: Enable Row-Level Security (RLS) for Multi-Tenant Data Isolation
-- This ensures complete data isolation at the database level

-- ============================================
-- Enable RLS on Core Tables
-- ============================================

-- Tenants (special case - no RLS needed, application controls access)
-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Businesses
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Branches
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

-- Products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on POS Tables
-- ============================================

-- POS Sessions
ALTER TABLE pos_sessions ENABLE ROW LEVEL SECURITY;

-- POS Orders
ALTER TABLE pos_orders ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Inventory Tables
-- ============================================

-- Warehouses
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;

-- Inventory Items
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

-- Inventory Batches
ALTER TABLE inventory_batches ENABLE ROW LEVEL SECURITY;

-- Stock Movements
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Supplier Tables
-- ============================================

-- Suppliers
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

-- Supplier Products
ALTER TABLE supplier_products ENABLE ROW LEVEL SECURITY;

-- Purchase Orders
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Delivery Tables
-- ============================================

-- Delivery Orders
ALTER TABLE delivery_orders ENABLE ROW LEVEL SECURITY;

-- Drivers
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Customer Tables
-- ============================================

-- Customers
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Content
ALTER TABLE content ENABLE ROW LEVEL SECURITY;

-- Customer Orders
ALTER TABLE customer_orders ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Payment Tables
-- ============================================

-- Transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Wallets
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Enable RLS on Audit Tables
-- ============================================

-- Audit Logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Event Logs
ALTER TABLE event_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Create RLS Policies
-- ============================================

-- Users: Only access users within same tenant
CREATE POLICY tenant_isolation_users ON users
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Businesses
CREATE POLICY tenant_isolation_businesses ON businesses
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Branches
CREATE POLICY tenant_isolation_branches ON branches
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Products
CREATE POLICY tenant_isolation_products ON products
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Categories
CREATE POLICY tenant_isolation_categories ON categories
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- POS Sessions
CREATE POLICY tenant_isolation_pos_sessions ON pos_sessions
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- POS Orders
CREATE POLICY tenant_isolation_pos_orders ON pos_orders
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Warehouses
CREATE POLICY tenant_isolation_warehouses ON warehouses
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Inventory Items
CREATE POLICY tenant_isolation_inventory_items ON inventory_items
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Inventory Batches
CREATE POLICY tenant_isolation_inventory_batches ON inventory_batches
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Stock Movements
CREATE POLICY tenant_isolation_stock_movements ON stock_movements
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Suppliers
CREATE POLICY tenant_isolation_suppliers ON suppliers
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Supplier Products
CREATE POLICY tenant_isolation_supplier_products ON supplier_products
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Purchase Orders
CREATE POLICY tenant_isolation_purchase_orders ON purchase_orders
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Delivery Orders
CREATE POLICY tenant_isolation_delivery_orders ON delivery_orders
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Drivers
CREATE POLICY tenant_isolation_drivers ON drivers
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Customers
CREATE POLICY tenant_isolation_customers ON customers
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Content
CREATE POLICY tenant_isolation_content ON content
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Customer Orders
CREATE POLICY tenant_isolation_customer_orders ON customer_orders
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Transactions
CREATE POLICY tenant_isolation_transactions ON transactions
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Wallets
CREATE POLICY tenant_isolation_wallets ON wallets
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Audit Logs
CREATE POLICY tenant_isolation_audit_logs ON audit_logs
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- Event Logs
CREATE POLICY tenant_isolation_event_logs ON event_logs
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- ============================================
-- Helper Functions for Tenant Context
-- ============================================

-- Function to set tenant context for a session
CREATE OR REPLACE FUNCTION set_tenant_context(p_tenant_id UUID)
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_tenant_id', p_tenant_id::text, false);
END;
$$ LANGUAGE plpgsql;

-- Function to get current tenant context
CREATE OR REPLACE FUNCTION get_tenant_context()
RETURNS UUID AS $$
BEGIN
  RETURN current_setting('app.current_tenant_id', true)::uuid;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Comments for Documentation
-- ============================================

COMMENT ON FUNCTION set_tenant_context IS 'Set tenant context for current session - must be called before querying tenant-scoped tables';
COMMENT ON FUNCTION get_tenant_context IS 'Get current tenant ID from session context';

-- ============================================
-- Verify RLS is enabled
-- ============================================

DO $$
DECLARE
  table_count INTEGER;
  rls_count INTEGER;
BEGIN
  -- Count tables with tenant_id
  SELECT COUNT(*) INTO table_count
  FROM information_schema.columns
  WHERE table_schema = 'public' 
    AND column_name = 'tenant_id';
  
  -- Count tables with RLS enabled
  SELECT COUNT(*) INTO rls_count
  FROM pg_tables
  WHERE schemaname = 'public'
    AND rowsecurity = true;
  
  RAISE NOTICE 'Tables with tenant_id: %', table_count;
  RAISE NOTICE 'Tables with RLS enabled: %', rls_count;
  
  IF rls_count < table_count THEN
    RAISE WARNING 'Not all tables with tenant_id have RLS enabled!';
  END IF;
END $$;
