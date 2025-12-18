-- Add vendor-related tables to existing database
-- Run this after your existing init-db.sql

-- ============================================
-- VENDORS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vendors (
    -- Primary Key
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

    -- Required Business Fields
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    industry VARCHAR(100) NOT NULL,

    -- Optional Fields
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('active', 'inactive', 'pending')),

    -- Media
    image_url TEXT,
    image_hash VARCHAR(64), -- SHA-256 hash for deduplication
    image_size_bytes INTEGER CHECK (image_size_bytes >= 0),
    image_mime_type VARCHAR(50),

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 1,

    -- Constraints
    UNIQUE(name),
    UNIQUE(code),

    -- Business Rules
    CONSTRAINT vendors_name_length CHECK (LENGTH(TRIM(name)) >= 2),
    CONSTRAINT vendors_code_pattern CHECK (code ~ '^[A-Z0-9_-]{2,50}$')
);

-- Indexes for vendors
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);
CREATE INDEX IF NOT EXISTS idx_vendors_industry ON vendors(industry);
CREATE INDEX IF NOT EXISTS idx_vendors_created_at ON vendors(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendors_updated_at ON vendors(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendors_deleted_at ON vendors(deleted_at);

-- ============================================
-- VENDOR AUTH CONFIGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vendor_auth_configs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    vendor_id UUID NOT NULL,

    -- Auth Type
    auth_type VARCHAR(20) NOT NULL
        CHECK (auth_type IN ('oauth2', 'api_key', 'basic', 'jwt', 'none')),
    is_enabled BOOLEAN NOT NULL DEFAULT true,

    -- OAuth2 Fields
    oauth2_client_id VARCHAR(500),
    oauth2_client_secret_encrypted TEXT,
    oauth2_auth_url TEXT,
    oauth2_token_url TEXT,
    oauth2_redirect_url TEXT,
    oauth2_scope VARCHAR(500),

    -- API Key Fields
    api_key_name VARCHAR(100),
    api_key_value_encrypted TEXT,
    api_key_header_name VARCHAR(100) DEFAULT 'X-API-Key',

    -- Basic Auth Fields
    basic_auth_username VARCHAR(500),
    basic_auth_password_encrypted TEXT,

    -- JWT Fields
    jwt_secret_encrypted TEXT,
    jwt_issuer VARCHAR(500),
    jwt_audience VARCHAR(500),

    -- Common
    last_validated_at TIMESTAMPTZ,
    validation_status VARCHAR(20)
        CHECK (validation_status IN ('valid', 'invalid', 'pending', 'expired')),
    validation_error TEXT,

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by_user_id UUID,
    updated_by_user_id UUID,

    -- Constraints
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,
    UNIQUE(vendor_id, auth_type)
);

-- Indexes for auth configs
CREATE INDEX IF NOT EXISTS idx_vendor_auth_configs_vendor_id ON vendor_auth_configs(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_auth_configs_auth_type ON vendor_auth_configs(auth_type);
CREATE INDEX IF NOT EXISTS idx_vendor_auth_configs_validation_status ON vendor_auth_configs(validation_status);

-- ============================================
-- VENDOR SYNC HISTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vendor_sync_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    vendor_id UUID NOT NULL,

    -- Sync Info
    sync_type VARCHAR(50) NOT NULL
        CHECK (sync_type IN ('full', 'incremental', 'manual', 'scheduled')),
    sync_status VARCHAR(20) NOT NULL
        CHECK (sync_status IN ('success', 'failed', 'in_progress', 'partial')),

    -- Metrics
    devices_synced INTEGER DEFAULT 0,
    parameters_synced INTEGER DEFAULT 0,
    data_points_synced INTEGER DEFAULT 0,

    -- Timing
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    duration_ms INTEGER,

    -- Error Info
    error_code VARCHAR(100),
    error_message TEXT,
    error_details JSONB,

    -- Metadata
    sync_trigger VARCHAR(100),
    sync_config_version INTEGER,

    -- Constraints
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,

    -- Business Rules
    CONSTRAINT valid_completion_time CHECK (completed_at IS NULL OR completed_at >= started_at),
    CONSTRAINT valid_duration CHECK (duration_ms IS NULL OR duration_ms >= 0)
);

-- Indexes for sync history
CREATE INDEX IF NOT EXISTS idx_vendor_sync_history_vendor_id ON vendor_sync_history(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_sync_history_started_at ON vendor_sync_history(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_sync_history_status ON vendor_sync_history(sync_status);

-- ============================================
-- VENDOR PARAMETERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vendor_parameters (
    vendor_id UUID NOT NULL,
    parameter_id UUID NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT false,
    default_value JSONB,
    validation_rules JSONB,

    -- Ordering
    display_order INTEGER NOT NULL DEFAULT 0,

    -- Metadata
    linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    linked_by_user_id UUID,

    -- Constraints
    PRIMARY KEY (vendor_id, parameter_id),
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,

    -- JSON validation
    CONSTRAINT default_value_is_valid_json 
        CHECK (default_value IS NULL OR jsonb_typeof(default_value) IN ('string', 'number', 'boolean', 'null'))
);

-- Indexes for vendor_parameters
CREATE INDEX IF NOT EXISTS idx_vendor_parameters_parameter_id ON vendor_parameters(parameter_id);
CREATE INDEX IF NOT EXISTS idx_vendor_parameters_display_order ON vendor_parameters(display_order);

-- ============================================
-- TRIGGER FOR VENDORS UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_vendors_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER IF NOT EXISTS trigger_update_vendors_updated_at
    BEFORE UPDATE ON vendors
    FOR EACH ROW
    EXECUTE FUNCTION update_vendors_updated_at();

-- ============================================
-- TRIGGER FOR VENDOR_AUTH_CONFIGS UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_vendor_auth_configs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER IF NOT EXISTS trigger_update_vendor_auth_configs_updated_at
    BEFORE UPDATE ON vendor_auth_configs
    FOR EACH ROW
    EXECUTE FUNCTION update_vendor_auth_configs_updated_at();

-- ============================================
-- SAMPLE DATA FOR DEVELOPMENT
-- ============================================
INSERT INTO vendors (name, code, industry, description, status) VALUES
    ('Acme IoT Solutions', 'ACME001', 'manufacturing', 'Leading provider of industrial IoT solutions', 'active'),
    ('EnergyGrid Systems', 'ENERGY001', 'energy', 'Smart grid and energy management systems', 'active'),
    ('HealthTech Medical', 'HEALTH001', 'healthcare', 'Medical device connectivity platform', 'pending')
ON CONFLICT (code) DO NOTHING;

-- Add triggers for existing tables compatibility
COMMENT ON TABLE vendors IS 'Vendor management system - stores vendor information';
COMMENT ON TABLE vendor_auth_configs IS 'Vendor authentication configurations (encrypted)';
COMMENT ON TABLE vendor_sync_history IS 'History of vendor data synchronization attempts';
COMMENT ON TABLE vendor_parameters IS 'Mapping between vendors and their supported parameters';

-- Grant permissions (adjust as needed)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO db_admin;