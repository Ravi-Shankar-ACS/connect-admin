-- Migration: Create rooms table
-- Description: Rooms belong to Spaces and will contain Devices (future)

-- Drop existing objects if any
DROP VIEW IF EXISTS rooms_with_hierarchy CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;

-- Create rooms table
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE RESTRICT,
  room_type VARCHAR(100),
  description TEXT,
  capacity INTEGER,
  area_sqm DECIMAL(10,2),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  
  -- Future device integration (prepared but not enforced yet)
  device_count INTEGER NOT NULL DEFAULT 0,
  
  -- Flexible data
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  
  -- Audit fields
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  -- Constraints
  CONSTRAINT chk_room_status CHECK (status IN ('active', 'inactive', 'maintenance', 'reserved')),
  CONSTRAINT chk_room_name_length CHECK (char_length(name) >= 3 AND char_length(name) <= 255),
  CONSTRAINT chk_room_code_format CHECK (code ~ '^ROOM-[0-9]+$'),
  CONSTRAINT chk_room_capacity_positive CHECK (capacity IS NULL OR capacity > 0),
  CONSTRAINT chk_room_area_positive CHECK (area_sqm IS NULL OR area_sqm > 0),
  CONSTRAINT chk_room_device_count CHECK (device_count >= 0)
);

-- Create indexes for performance
CREATE INDEX idx_rooms_space_id ON rooms(space_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_status ON rooms(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_type ON rooms(room_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_name ON rooms(name) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_code ON rooms(code);
CREATE INDEX idx_rooms_created_at ON rooms(created_at DESC);
CREATE INDEX idx_rooms_deleted_at ON rooms(deleted_at);
CREATE INDEX idx_rooms_tags ON rooms USING gin(tags);

-- Create unique partial index for room names within a space (soft delete support)
CREATE UNIQUE INDEX idx_rooms_unique_name_per_space 
  ON rooms(space_id, LOWER(name)) 
  WHERE deleted_at IS NULL;

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_rooms_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER trigger_rooms_updated_at
  BEFORE UPDATE ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_rooms_updated_at();

-- Function to generate next room code
CREATE OR REPLACE FUNCTION generate_room_code()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  new_code TEXT;
BEGIN
  -- Get the highest existing number from room codes
  SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 'ROOM-([0-9]+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM rooms;
  
  -- Format as ROOM-001, ROOM-002, etc.
  new_code := 'ROOM-' || LPAD(next_num::TEXT, 3, '0');
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Function to validate space exists before room creation
CREATE OR REPLACE FUNCTION validate_room_space()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if space exists and is not deleted
  IF NOT EXISTS (
    SELECT 1 FROM spaces 
    WHERE id = NEW.space_id 
    AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Space with id % does not exist or is deleted', NEW.space_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to validate space before insert/update
CREATE TRIGGER trigger_validate_room_space
  BEFORE INSERT OR UPDATE OF space_id ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION validate_room_space();

-- Comments for documentation
COMMENT ON TABLE rooms IS 'Bottom-level hierarchy: Rooms belong to Spaces and will contain Devices';
COMMENT ON COLUMN rooms.code IS 'Auto-generated unique code (ROOM-001, ROOM-002, etc.)';
COMMENT ON COLUMN rooms.space_id IS 'Foreign key to parent space (ON DELETE RESTRICT)';
COMMENT ON COLUMN rooms.room_type IS 'Type of room (e.g., meeting, office, lab, storage, server_room)';
COMMENT ON COLUMN rooms.status IS 'Room status: active, inactive, maintenance, reserved';
COMMENT ON COLUMN rooms.capacity IS 'Maximum occupancy/capacity';
COMMENT ON COLUMN rooms.device_count IS 'Count of devices in room (prepared for future device integration)';
COMMENT ON COLUMN rooms.deleted_at IS 'Soft delete timestamp - NULL means active';