-- ============================================
-- PARAMETERS BACKEND IMPLEMENTATION
-- Add these tables to your existing database
-- Run: psql -h 13.233.133.195 -U db_admin -d test_db -f scripts/add-parameter-tables.sql
-- ============================================

-- ============================================
-- 1. PARAMETERS TABLE (Main entity)
-- ============================================
CREATE TABLE IF NOT EXISTS parameters (
    -- Primary Key
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Core Fields (Required)
    name VARCHAR(255) NOT NULL,
    key VARCHAR(100) NOT NULL,
    
    -- Data Type Configuration
    variable_type VARCHAR(50) NOT NULL
        CHECK (variable_type IN ('STRING', 'INTEGER', 'FLOAT', 'BOOLEAN', 'ARRAY', 
                                'INTEGER_RANGE', 'FLOAT_RANGE', 'ENUM', 'JSON')),
    is_constant BOOLEAN DEFAULT false,
    
    -- Constant/Default Value (JSONB for flexibility)
    constant_value JSONB,
    
    -- Range Config (for RANGE types)
    range_min NUMERIC,
    range_max NUMERIC,
    
    -- Enum Config (for ENUM type)
    enum_element_type VARCHAR(50)
        CHECK (enum_element_type IN ('STRING', 'NUMBER', 'BOOLEAN')),
    enum_values TEXT[], -- Array of allowed values
    
    -- Advanced Fields
    pin_count INTEGER CHECK (pin_count >= 0),
    pin_type VARCHAR(50)
        CHECK (pin_type IN ('GPIO', 'ANALOG', 'DIGITAL', 'PWM', 'I2C', 'SPI')),
    
    -- Unit & Validation
    unit VARCHAR(50),
    validation_rules TEXT,
    default_value JSONB,
    
    -- Status & Lifecycle (matching vendor pattern)
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),
    
    -- Metadata (matching vendor pattern exactly)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 1,
    
    -- Audit Fields
    created_by_user_id UUID REFERENCES users(id),
    updated_by_user_id UUID REFERENCES users(id),
    
    -- Constraints (business rules)
    CONSTRAINT parameters_name_length CHECK (LENGTH(TRIM(name)) >= 2),
    CONSTRAINT parameters_key_pattern CHECK (key ~ '^[a-z][a-z0-9_]*$'),
    CONSTRAINT parameters_key_unique UNIQUE(key),
    CONSTRAINT valid_range CHECK (
        (variable_type NOT IN ('INTEGER_RANGE', 'FLOAT_RANGE')) OR 
        (range_min IS NOT NULL AND range_max IS NOT NULL AND range_min < range_max)
    ),
    CONSTRAINT valid_enum CHECK (
        (variable_type != 'ENUM') OR 
        (enum_element_type IS NOT NULL AND enum_values IS NOT NULL AND array_length(enum_values, 1) > 0)
    )
);

-- Indexes (matching vendor pattern)
CREATE INDEX IF NOT EXISTS idx_parameters_status ON parameters(status);
CREATE INDEX IF NOT EXISTS idx_parameters_variable_type ON parameters(variable_type);
CREATE INDEX IF NOT EXISTS idx_parameters_key ON parameters(key);
CREATE INDEX IF NOT EXISTS idx_parameters_created_at ON parameters(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_parameters_deleted_at ON parameters(deleted_at);
CREATE INDEX IF NOT EXISTS idx_parameters_updated_by_user_id ON parameters(updated_by_user_id);

-- ============================================
-- 2. UPDATE VENDOR_PARAMETERS TABLE (Add foreign key)
-- ============================================
-- First, check if constraint exists
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_vendor_parameters_parameter' 
        AND table_name = 'vendor_parameters'
    ) THEN
        -- Add foreign key constraint
        ALTER TABLE vendor_parameters 
        ADD CONSTRAINT fk_vendor_parameters_parameter 
        FOREIGN KEY (parameter_id) REFERENCES parameters(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add updated_at column if not exists
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_parameters' 
        AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE vendor_parameters 
        ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
    END IF;
END $$;

-- ============================================
-- 3. PARAMETER AUDIT LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS parameter_audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parameter_id UUID NOT NULL REFERENCES parameters(id) ON DELETE CASCADE,
    
    -- Action Details (matching vendor audit pattern)
    action VARCHAR(50) NOT NULL
        CHECK (action IN ('create', 'update', 'deactivate', 'activate', 
                         'link_vendor', 'unlink_vendor', 'clone', 'delete_attempt')),
    
    -- Actor
    user_id UUID NOT NULL REFERENCES users(id),
    user_email VARCHAR(255),
    
    -- Changes (JSON diff)
    before_state JSONB,
    after_state JSONB,
    changed_fields TEXT[],
    
    -- Vendor Linking (if applicable)
    vendor_id UUID REFERENCES vendors(id),
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for audit logs
CREATE INDEX IF NOT EXISTS idx_parameter_audit_logs_parameter_id ON parameter_audit_logs(parameter_id);
CREATE INDEX IF NOT EXISTS idx_parameter_audit_logs_user_id ON parameter_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_parameter_audit_logs_created_at ON parameter_audit_logs(created_at DESC);

-- ============================================
-- 4. TRIGGERS (Matching vendor pattern)
-- ============================================

-- Trigger for parameters updated_at
CREATE OR REPLACE FUNCTION update_parameters_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_update_parameters_updated_at'
    ) THEN
        CREATE TRIGGER trigger_update_parameters_updated_at
            BEFORE UPDATE ON parameters
            FOR EACH ROW
            EXECUTE FUNCTION update_parameters_updated_at();
    END IF;
END $$;

-- Trigger for vendor_parameters updated_at
CREATE OR REPLACE FUNCTION update_vendor_parameters_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_update_vendor_parameters_updated_at'
    ) THEN
        CREATE TRIGGER trigger_update_vendor_parameters_updated_at
            BEFORE UPDATE ON vendor_parameters
            FOR EACH ROW
            EXECUTE FUNCTION update_vendor_parameters_updated_at();
    END IF;
END $$;

-- ============================================
-- 5. SAMPLE DATA FOR DEVELOPMENT (Optional)
-- ============================================
-- Uncomment for development testing
/*
INSERT INTO parameters (name, key, variable_type, unit, validation_rules, default_value) VALUES
    ('Temperature', 'temperature', 'FLOAT', '°C', 'Range: -50 to 150', '20.0'),
    ('Voltage', 'voltage', 'FLOAT', 'V', 'Range: 0 to 500', '220.0'),
    ('Humidity', 'humidity', 'INTEGER', '%', 'Range: 0 to 100', '50'),
    ('Device Status', 'status', 'ENUM', '-', 'Enum: online, offline, error', 'offline')
ON CONFLICT (key) DO NOTHING;

-- Link some parameters to vendors for testing
INSERT INTO vendor_parameters (vendor_id, parameter_id, is_required, display_order) 
SELECT v.id, p.id, true, 1
FROM vendors v, parameters p 
WHERE v.code = 'ACME001' AND p.key IN ('temperature', 'voltage')
ON CONFLICT (vendor_id, parameter_id) DO NOTHING;
*/

-- ============================================
-- 6. COMMENTS (for documentation)
-- ============================================
COMMENT ON TABLE parameters IS 'Global reusable parameter definitions - independent entity';
COMMENT ON TABLE parameter_audit_logs IS 'Audit trail for all parameter operations';
COMMENT ON COLUMN parameters.key IS 'Unique snake_case identifier (lowercase letters, numbers, underscores)';
COMMENT ON COLUMN parameters.variable_type IS 'Data type: STRING, INTEGER, FLOAT, BOOLEAN, ARRAY, INTEGER_RANGE, FLOAT_RANGE, ENUM, JSON';
COMMENT ON COLUMN parameters.status IS 'active = usable, inactive = blocked (cannot be newly linked)';

-- ============================================
-- 7. GRANT PERMISSIONS (if needed)
-- ============================================
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO db_admin;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$ 
BEGIN 
    RAISE NOTICE '✅ Parameters database schema created successfully!';
    RAISE NOTICE '   - Created: parameters table';
    RAISE NOTICE '   - Updated: vendor_parameters table (added FK constraint)';
    RAISE NOTICE '   - Created: parameter_audit_logs table';
    RAISE NOTICE '   - Created: triggers for updated_at';
    RAISE NOTICE ' ';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Run the SQL script: psql -h 13.233.133.195 -U db_admin -d test_db -f scripts/add-parameter-tables.sql';
    RAISE NOTICE '2. Implement backend TypeScript files';
    RAISE NOTICE '3. Test with sample data (uncomment lines 160-170)';
END $$;