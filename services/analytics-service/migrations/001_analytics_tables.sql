-- Analytics Service Database Migrations
-- This file contains additional tables needed for the analytics service

-- Analytics Cache for real-time data
CREATE TABLE IF NOT EXISTS analytics_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  data_type VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_cache_tenant_id ON analytics_cache(tenant_id);
CREATE INDEX idx_analytics_cache_type ON analytics_cache(data_type);
CREATE INDEX idx_analytics_cache_expires ON analytics_cache(expires_at);

-- Daily Aggregates for performance
CREATE TABLE IF NOT EXISTS analytics_daily_aggregates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  date DATE NOT NULL,
  data_type VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, date, data_type)
);

CREATE INDEX idx_daily_aggregates_tenant_date ON analytics_daily_aggregates(tenant_id, date);
CREATE INDEX idx_daily_aggregates_type ON analytics_daily_aggregates(data_type);

-- Monthly Aggregates for long-term analytics
CREATE TABLE IF NOT EXISTS analytics_monthly_aggregates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  date DATE NOT NULL,
  data_type VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, date, data_type)
);

CREATE INDEX idx_monthly_aggregates_tenant_date ON analytics_monthly_aggregates(tenant_id, date);
CREATE INDEX idx_monthly_aggregates_type ON analytics_monthly_aggregates(data_type);

-- Generated Reports storage
CREATE TABLE IF NOT EXISTS generated_reports (
  id VARCHAR(255) PRIMARY KEY,
  tenant_id UUID NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  file_path TEXT,
  status VARCHAR(50) DEFAULT 'completed'
);

CREATE INDEX idx_generated_reports_tenant_id ON generated_reports(tenant_id);
CREATE INDEX idx_generated_reports_created ON generated_reports(created_at);

-- Aggregation Jobs tracking
CREATE TABLE IF NOT EXISTS aggregation_jobs (
  id VARCHAR(255) PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  records_processed INTEGER DEFAULT 0,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_aggregation_jobs_status ON aggregation_jobs(status);
CREATE INDEX idx_aggregation_jobs_type ON aggregation_jobs(type);
CREATE INDEX idx_aggregation_jobs_created ON aggregation_jobs(created_at);

-- Report Schedules
CREATE TABLE IF NOT EXISTS report_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  format VARCHAR(20) NOT NULL,
  frequency VARCHAR(20) NOT NULL,
  time TIME NOT NULL,
  timezone VARCHAR(50) DEFAULT 'UTC',
  email_to TEXT[] DEFAULT '{}',
  filters JSONB DEFAULT '{}',
  sections TEXT[] DEFAULT '{}',
  include_charts BOOLEAN DEFAULT false,
  enabled BOOLEAN DEFAULT true,
  last_run_at TIMESTAMP WITH TIME ZONE,
  next_run_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_report_schedules_tenant_id ON report_schedules(tenant_id);
CREATE INDEX idx_report_schedules_enabled ON report_schedules(enabled);
CREATE INDEX idx_report_schedules_next_run ON report_schedules(next_run_at);

-- Export Jobs tracking
CREATE TABLE IF NOT EXISTS export_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  export_type VARCHAR(50) NOT NULL,
  format VARCHAR(20) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  file_path TEXT,
  file_size BIGINT,
  email_to TEXT[] DEFAULT '{}',
  filters JSONB DEFAULT '{}',
  error_message TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_export_jobs_tenant_id ON export_jobs(tenant_id);
CREATE INDEX idx_export_jobs_status ON export_jobs(status);
CREATE INDEX idx_export_jobs_created ON export_jobs(created_at);

-- Dashboard configurations
CREATE TABLE IF NOT EXISTS dashboard_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  dashboard_id VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  config JSONB NOT NULL,
  widgets JSONB NOT NULL,
  kpis JSONB DEFAULT '[]',
  filters JSONB DEFAULT '{}',
  is_public BOOLEAN DEFAULT false,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, dashboard_id)
);

CREATE INDEX idx_dashboard_configs_tenant_id ON dashboard_configs(tenant_id);
CREATE INDEX idx_dashboard_configs_type ON dashboard_configs(type);
CREATE INDEX idx_dashboard_configs_public ON dashboard_configs(is_public);

-- KPI Definitions
CREATE TABLE IF NOT EXISTS kpi_definitions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  calculation_method JSONB NOT NULL,
  target_value DECIMAL(10, 2),
  unit VARCHAR(50),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, name)
);

CREATE INDEX idx_kpi_definitions_tenant_id ON kpi_definitions(tenant_id);
CREATE INDEX idx_kpi_definitions_category ON kpi_definitions(category);

-- KPI Values tracking
CREATE TABLE IF NOT EXISTS kpi_values (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  kpi_id UUID NOT NULL REFERENCES kpi_definitions(id),
  value DECIMAL(10, 2) NOT NULL,
  target_value DECIMAL(10, 2),
  date DATE NOT NULL,
  branch_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, kpi_id, date, branch_id)
);

CREATE INDEX idx_kpi_values_tenant_id ON kpi_values(tenant_id);
CREATE INDEX idx_kpi_values_date ON kpi_values(date);
CREATE INDEX idx_kpi_values_branch ON kpi_values(branch_id);

-- Analytics Events for tracking user interactions
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  event_data JSONB NOT NULL,
  user_id UUID,
  session_id VARCHAR(255),
  page_url TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_tenant_id ON analytics_events(tenant_id);
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_created ON analytics_events(created_at);

-- Funnel Analytics
CREATE TABLE IF NOT EXISTS funnel_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  funnel_name VARCHAR(255) NOT NULL,
  step_name VARCHAR(255) NOT NULL,
  step_order INTEGER NOT NULL,
  user_count INTEGER NOT NULL,
  conversion_rate DECIMAL(5, 2),
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, funnel_name, step_name, date)
);

CREATE INDEX idx_funnel_analytics_tenant_id ON funnel_analytics(tenant_id);
CREATE INDEX idx_funnel_analytics_funnel ON funnel_analytics(funnel_name);
CREATE INDEX idx_funnel_analytics_date ON funnel_analytics(date);

-- Real-time subscriptions
CREATE TABLE IF NOT EXISTS realtime_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  connection_id VARCHAR(255) NOT NULL,
  subscription_type VARCHAR(50) NOT NULL,
  filters JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  last_ping TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, connection_id, subscription_type)
);

CREATE INDEX idx_realtime_subscriptions_tenant ON realtime_subscriptions(tenant_id);
CREATE INDEX idx_realtime_subscriptions_active ON realtime_subscriptions(is_active);

-- Apply updated_at triggers
CREATE TRIGGER update_analytics_cache_updated_at BEFORE UPDATE ON analytics_cache
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_aggregates_updated_at BEFORE UPDATE ON analytics_daily_aggregates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monthly_aggregates_updated_at BEFORE UPDATE ON analytics_monthly_aggregates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_report_schedules_updated_at BEFORE UPDATE ON report_schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dashboard_configs_updated_at BEFORE UPDATE ON dashboard_configs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kpi_definitions_updated_at BEFORE UPDATE ON kpi_definitions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();