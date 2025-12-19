-- ============================================
-- ITEM TYPES BACKEND IMPLEMENTATION
-- Add these tables to your existing database
-- Run: psql -h 13.233.133.195 -U db_admin -d test_db -f scripts/add-item-type-tables.sql
-- ============================================

-- ============================================
-- 1. ITEM TYPES TABLE (Main Entity)
-- ============================================
CREATE TABLE IF NOT EXISTS item_types (
    -- Primary Key
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Required Fields
    name VARCHAR(255) NOT NULL,
    vendor_id UUID NOT NULL,
    
    -- Optional Fields
    description TEXT,
    image_url TEXT,
    image_hash VARCHAR(64),
    synonyms TEXT[] DEFAULT '{}',
    
    -- Policy References (Optional - Model B)
    default_communication_policy_id UUID,
    default_messaging_policy_id UUID,
    
    -- Status Management
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive', 'locked')),
    
    -- Metadata (matching vendor/parameter pattern)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 1,
    
    -- Audit Fields
    created_by_user_id UUID REFERENCES users(id),
    updated_by_user_id UUID REFERENCES users(id),
    
    -- Foreign Keys
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT,
    
    -- Business Constraints
    UNIQUE(vendor_id, name),
    CONSTRAINT item_types_name_length CHECK (LENGTH(TRIM(name)) >= 2)
);

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_item_types_vendor_id ON item_types(vendor_id);
CREATE INDEX IF NOT EXISTS idx_item_types_status ON item_types(status);
CREATE INDEX IF NOT EXISTS idx_item_types_created_at ON item_types(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_item_types_vendor_name ON item_types(vendor_id, name) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_item_types_deleted_at ON item_types(deleted_at);

-- ============================================
-- 2. ITEM TYPE PARAMETERS TABLE (Parameter Linking)
-- ============================================
CREATE TABLE IF NOT EXISTS item_type_parameters (
    -- Composite Primary Key
    item_type_id UUID NOT NULL,
    parameter_id UUID NOT NULL,
    
    -- Configuration
    is_required BOOLEAN DEFAULT FALSE,
    default_value JSONB,
    validation_override JSONB,
    
    -- UI Ordering
    display_order INTEGER DEFAULT 0,
    group_name VARCHAR(100),
    
    -- Metadata
    linked_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    linked_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    PRIMARY KEY (item_type_id, parameter_id),
    FOREIGN KEY (item_type_id) REFERENCES item_types(id) ON DELETE CASCADE,
    FOREIGN KEY (parameter_id) REFERENCES parameters(id) ON DELETE CASCADE,
    
    -- Parameter-specific validation
    CONSTRAINT valid_default_value CHECK (
        default_value IS NULL OR
        jsonb_typeof(default_value) IN ('string', 'number', 'boolean', 'null')
    )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_itp_item_type ON item_type_parameters(item_type_id);
CREATE INDEX IF NOT EXISTS idx_itp_parameter ON item_type_parameters(parameter_id);
CREATE INDEX IF NOT EXISTS idx_itp_display_order ON item_type_parameters(display_order);

-- ============================================
-- 3. ITEMS TABLE (Device Instance Templates)
-- ============================================
CREATE TABLE IF NOT EXISTS items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Hierarchy
    item_type_id UUID NOT NULL,
    vendor_id UUID NOT NULL,
    
    -- Identity
    serial_number VARCHAR(100) UNIQUE,
    batch_id VARCHAR(100),
    
    -- Configuration Overrides
    comm_policy_override_id UUID,
    msg_policy_override_id UUID,
    parameter_values JSONB,
    
    -- Lifecycle
    status VARCHAR(20) DEFAULT 'available'
        CHECK (status IN ('available', 'provisioned', 'deployed', 'retired')),
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by_user_id UUID REFERENCES users(id),
    
    -- Constraints
    FOREIGN KEY (item_type_id) REFERENCES item_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT,
    
    -- Hierarchy validation
    CONSTRAINT vendor_hierarchy CHECK (
        vendor_id = (SELECT vendor_id FROM item_types WHERE id = item_type_id)
    )
);

-- Indexes for items
CREATE INDEX IF NOT EXISTS idx_items_item_type ON items(item_type_id);
CREATE INDEX IF NOT EXISTS idx_items_vendor ON items(vendor_id);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_items_batch ON items(batch_id);

-- ============================================
-- 4. ITEM TYPE AUDIT LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS item_type_audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    item_type_id UUID NOT NULL,
    
    -- Action Types
    action VARCHAR(50) NOT NULL
        CHECK (action IN (
            'create', 'update', 'delete', 'deactivate', 'activate',
            'link_parameter', 'unlink_parameter',
            'attach_policy', 'detach_policy'
        )),
    
    -- User Context
    user_id UUID REFERENCES users(id),
    user_email VARCHAR(255),
    
    -- Change Tracking
    before_state JSONB,
    after_state JSONB,
    changed_fields TEXT[],
    
    -- Context
    parameter_id UUID,
    policy_id UUID,
    vendor_id UUID,
    
    -- Timestamp
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (item_type_id) REFERENCES item_types(id) ON DELETE CASCADE,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id)
);

-- Indexes for audit logs
CREATE INDEX IF NOT EXISTS idx_item_type_audit_item ON item_type_audit_logs(item_type_id);
CREATE INDEX IF NOT EXISTS idx_item_type_audit_action ON item_type_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_item_type_audit_created_at ON item_type_audit_logs(created_at DESC);

-- ============================================
-- 5. TRIGGERS
-- ============================================

-- Trigger: Auto-update updated_at and version
CREATE OR REPLACE FUNCTION update_item_type_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_item_type_updated_at'
    ) THEN
        CREATE TRIGGER trigger_item_type_updated_at
            BEFORE UPDATE ON item_types
            FOR EACH ROW
            EXECUTE FUNCTION update_item_type_updated_at();
    END IF;
END $$;

-- Trigger: Auto-lock when items are created
CREATE OR REPLACE FUNCTION auto_lock_item_type_on_item_creation()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE item_types
    SET status = 'locked'
    WHERE id = NEW.item_type_id
    AND status = 'active';
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_auto_lock_item_type'
    ) THEN
        CREATE TRIGGER trigger_auto_lock_item_type
            AFTER INSERT ON items
            FOR EACH ROW
            EXECUTE FUNCTION auto_lock_item_type_on_item_creation();
    END IF;
END $$;

-- Trigger: Validate vendor hierarchy for items
CREATE OR REPLACE FUNCTION validate_item_vendor_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
    item_type_vendor_id UUID;
BEGIN
    SELECT vendor_id INTO item_type_vendor_id
    FROM item_types
    WHERE id = NEW.item_type_id;
    
    IF NEW.vendor_id != item_type_vendor_id THEN
        RAISE EXCEPTION 'Item vendor must match Item Type vendor';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_validate_item_vendor'
    ) THEN
        CREATE TRIGGER trigger_validate_item_vendor
            BEFORE INSERT OR UPDATE ON items
            FOR EACH ROW
            EXECUTE FUNCTION validate_item_vendor_hierarchy();
    END IF;
END $$;

-- ============================================
-- 6. COMMENTS (Documentation)
-- ============================================
COMMENT ON TABLE item_types IS 'Device models/blueprints - defines what a device is';
COMMENT ON TABLE item_type_parameters IS 'Links parameters to item types with configuration';
COMMENT ON TABLE items IS 'Device instance templates - created from item types';
COMMENT ON TABLE item_type_audit_logs IS 'Audit trail for all item type operations';

COMMENT ON COLUMN item_types.status IS 'active = usable, inactive = blocked, locked = has items (auto)';
COMMENT ON COLUMN item_types.vendor_id IS 'Immutable - vendor cannot be changed after creation';

-- ============================================
-- 7. SUCCESS MESSAGE
-- ============================================
DO $$ 
BEGIN 
    RAISE NOTICE '✅ Item Types database schema created successfully!';
    RAISE NOTICE '   - Created: item_types table';
    RAISE NOTICE '   - Created: item_type_parameters table';
    RAISE NOTICE '   - Created: items table';
    RAISE NOTICE '   - Created: item_type_audit_logs table';
    RAISE NOTICE '   - Created: Auto-lock trigger';
    RAISE NOTICE '   - Created: Vendor hierarchy validation trigger';
    RAISE NOTICE ' ';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Implement TypeScript backend files';
    RAISE NOTICE '2. Test with sample data';
    RAISE NOTICE '3. Integrate with frontend';
END $$;