-- ============================================
-- COMMUNICATION POLICIES DATABASE SCHEMA
-- Run: psql -h 13.233.133.195 -U db_admin -d test_db -f scripts/add-comm-policy-tables.sql
-- ============================================

-- ============================================
-- 1. DROP EXISTING TABLES (if needed)
-- ============================================
DROP TABLE IF EXISTS comm_policy_audit_logs CASCADE;
DROP TABLE IF EXISTS item_type_comm_policies CASCADE;
DROP TABLE IF EXISTS communication_policies CASCADE;

-- ============================================
-- 2. COMMUNICATION POLICIES TABLE
-- ============================================
CREATE TABLE communication_policies (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Identity Fields
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50), -- Icon identifier (e.g., 'radio', 'wifi', 'cpu')
    image_url TEXT, -- Optional uploaded icon URL
    group_name VARCHAR(100) NOT NULL, -- Unique logical grouping
    
    -- Transport Configuration (IMMUTABLE after Active)
    protocol VARCHAR(50) NOT NULL CHECK (
        protocol IN ('MQTT', 'HTTP', 'WebSocket', 'TCP')
    ),
    auth_mode VARCHAR(50) NOT NULL CHECK (
        auth_mode IN ('OAuth2', 'Certificates', 'Token', 'API_Key', 'None')
    ),
    firmware_controlled BOOLEAN DEFAULT FALSE,
    
    -- Topic/Endpoint Configuration
    centric_type VARCHAR(20) DEFAULT 'TOPIC' CHECK (
        centric_type IN ('TOPIC', 'PAYLOAD')
    ),
    
    -- Topic-Centric Configuration
    topic VARCHAR(255), -- Single topic for topic-centric
    message_structure TEXT, -- JSON structure for messages
    need_confirmation BOOLEAN DEFAULT FALSE,
    confirmation_structure TEXT, -- JSON structure for confirmation
    
    -- Payload-Centric Configuration
    payload_topics TEXT[], -- Array of topics for payload-centric
    payload_message_structure TEXT,
    payload_confirmation_structure TEXT,
    
    -- Connection Constraints (JSON for flexibility)
    connection_constraints JSONB DEFAULT '{
        "timeout": 30,
        "keepAlive": 60,
        "retryLimit": 3,
        "retryDelay": 5
    }'::jsonb,
    
    -- Status Management
    status VARCHAR(20) DEFAULT 'Draft' CHECK (
        status IN ('Draft', 'Active', 'Deprecated')
    ),
    
    -- Audit Fields
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    
    -- User Tracking
    created_by_user_id UUID REFERENCES users(id),
    updated_by_user_id UUID REFERENCES users(id),
    
    -- Version Control
    version INTEGER DEFAULT 1,
    
    -- Constraints
    CONSTRAINT comm_policies_name_unique UNIQUE (name),
    CONSTRAINT comm_policies_group_unique UNIQUE (group_name)
);

-- Indexes for Performance
CREATE INDEX idx_comm_policies_status ON communication_policies(status);
CREATE INDEX idx_comm_policies_protocol ON communication_policies(protocol);
CREATE INDEX idx_comm_policies_group_name ON communication_policies(group_name);
CREATE INDEX idx_comm_policies_created_at ON communication_policies(created_at);
CREATE INDEX idx_comm_policies_name ON communication_policies(name) WHERE deleted_at IS NULL;
CREATE INDEX idx_comm_policies_centric_type ON communication_policies(centric_type);

-- ============================================
-- 3. ITEM TYPE - COMM POLICY JUNCTION TABLE
-- ============================================
CREATE TABLE item_type_comm_policies (
    -- Composite Primary Key
    item_type_id UUID NOT NULL, -- Will reference item_types(id) when that table exists
    comm_policy_id UUID REFERENCES communication_policies(id) ON DELETE CASCADE,
    
    -- Link Configuration
    is_default BOOLEAN DEFAULT FALSE,
    override_constraints JSONB, -- Optional constraint overrides
    
    -- Audit Fields
    linked_at TIMESTAMPTZ DEFAULT NOW(),
    linked_by_user_id UUID REFERENCES users(id),
    
    -- Composite Primary Key
    PRIMARY KEY (item_type_id, comm_policy_id)
);

-- Indexes
CREATE INDEX idx_item_type_comm_policies_item_type ON item_type_comm_policies(item_type_id);
CREATE INDEX idx_item_type_comm_policies_comm_policy ON item_type_comm_policies(comm_policy_id);

-- ============================================
-- 4. AUDIT LOG TABLE
-- ============================================
CREATE TABLE comm_policy_audit_logs (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Reference
    comm_policy_id UUID REFERENCES communication_policies(id) ON DELETE SET NULL,
    
    -- Action Details
    action VARCHAR(50) NOT NULL CHECK (
        action IN (
            'create', 'update', 'delete', 'activate',
            'deactivate', 'deprecate', 'clone', 
            'link_item_type', 'unlink_item_type'
        )
    ),
    
    -- User Information
    user_id UUID REFERENCES users(id),
    user_email VARCHAR(255),
    
    -- Change Tracking
    before_state JSONB,
    after_state JSONB,
    changed_fields TEXT[],
    
    -- Item Type Context (for link/unlink actions)
    item_type_id UUID, -- Will reference item_types when available
    
    -- Request Context
    ip_address INET,
    user_agent TEXT,
    
    -- Timestamp
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_comm_policy_audit_logs_policy ON comm_policy_audit_logs(comm_policy_id);
CREATE INDEX idx_comm_policy_audit_logs_action ON comm_policy_audit_logs(action);
CREATE INDEX idx_comm_policy_audit_logs_created_at ON comm_policy_audit_logs(created_at);
CREATE INDEX idx_comm_policy_audit_logs_user ON comm_policy_audit_logs(user_id);

-- ============================================
-- 5. TRIGGERS FOR updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_comm_policies_updated_at
    BEFORE UPDATE ON communication_policies
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 6. SAMPLE DATA (Optional - for testing)
-- ============================================
-- Uncomment to insert sample policies

/*
INSERT INTO communication_policies (
    name, description, icon, group_name, protocol, auth_mode,
    firmware_controlled, centric_type, topic, message_structure,
    status
) VALUES 
(
    'MQTT over TLS',
    'Secure MQTT communication with TLS encryption',
    'radio',
    'mqtt_secure_v1',
    'MQTT',
    'Certificates',
    FALSE,
    'TOPIC',
    'devices/{device_id}/telemetry',
    '{"temperature": 0, "humidity": 0}',
    'Active'
),
(
    'HTTP Push',
    'Standard HTTP POST for data ingestion',
    'wifi',
    'http_push_v1',
    'HTTP',
    'Token',
    TRUE,
    'PAYLOAD',
    ARRAY['api/v1/data', 'api/v1/events'],
    '{"data": [], "timestamp": ""}',
    'Active'
),
(
    'WebSocket Stream',
    'Real-time bidirectional communication',
    'cpu',
    'websocket_v1',
    'WebSocket',
    'OAuth2',
    FALSE,
    'TOPIC',
    'ws/{device_id}/stream',
    '{"event": "", "payload": {}}',
    'Draft'
);
*/

-- ============================================
-- 7. SUCCESS MESSAGE
-- ============================================
DO $$ 
BEGIN 
    RAISE NOTICE '✅ Communication Policies database schema created successfully!';
    RAISE NOTICE '   - Created: communication_policies table';
    RAISE NOTICE '   - Created: item_type_comm_policies junction table';
    RAISE NOTICE '   - Created: comm_policy_audit_logs table';
    RAISE NOTICE '   - Created: triggers for updated_at';
    RAISE NOTICE ' ';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Implement backend TypeScript files (models, services, controllers, routes)';
    RAISE NOTICE '2. Register routes in app.ts';
    RAISE NOTICE '3. Test with Postman/curl';
END $$;