-- Migration: Create spaces table
-- Description: Spaces belong to Projects and contain Rooms

-- Drop existing objects if any
DROP VIEW IF EXISTS spaces_with_counts CASCADE;
DROP TABLE IF EXISTS spaces CASCADE;

-- Create spaces table
CREATE TABLE spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  description TEXT,
  floor_level VARCHAR(50),
  area_sqm DECIMAL(10,2),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  
  -- Flexible data
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  
  -- Audit fields
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  -- Constraints
  CONSTRAINT chk_space_status CHECK (status IN ('active', 'inactive', 'maintenance', 'under_construction')),
  CONSTRAINT chk_space_name_length CHECK (char_length(name) >= 3 AND char_length(name) <= 255),
  CONSTRAINT chk_space_code_format CHECK (code ~ '^SPC-[0-9]+$'),
  CONSTRAINT chk_space_area_positive CHECK (area_sqm IS NULL OR area_sqm > 0)
);

-- Create indexes for performance
CREATE INDEX idx_spaces_project_id ON spaces(project_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_spaces_status ON spaces(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_spaces_name ON spaces(name) WHERE deleted_at IS NULL;
CREATE INDEX idx_spaces_code ON spaces(code);
CREATE INDEX idx_spaces_created_at ON spaces(created_at DESC);
CREATE INDEX idx_spaces_deleted_at ON spaces(deleted_at);
CREATE INDEX idx_spaces_tags ON spaces USING gin(tags);
CREATE INDEX idx_spaces_floor_level ON spaces(floor_level) WHERE deleted_at IS NULL;

-- Create unique partial index for space names within a project (soft delete support)
CREATE UNIQUE INDEX idx_spaces_unique_name_per_project 
  ON spaces(project_id, LOWER(name)) 
  WHERE deleted_at IS NULL;

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_spaces_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER trigger_spaces_updated_at
  BEFORE UPDATE ON spaces
  FOR EACH ROW
  EXECUTE FUNCTION update_spaces_updated_at();

-- Function to generate next space code
CREATE OR REPLACE FUNCTION generate_space_code()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  new_code TEXT;
BEGIN
  -- Get the highest existing number from space codes
  SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 'SPC-([0-9]+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM spaces;
  
  -- Format as SPC-001, SPC-002, etc.
  new_code := 'SPC-' || LPAD(next_num::TEXT, 3, '0');
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Function to validate project exists before space creation
CREATE OR REPLACE FUNCTION validate_space_project()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if project exists and is not deleted
  IF NOT EXISTS (
    SELECT 1 FROM projects 
    WHERE id = NEW.project_id 
    AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Project with id % does not exist or is deleted', NEW.project_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to validate project before insert/update
CREATE TRIGGER trigger_validate_space_project
  BEFORE INSERT OR UPDATE OF project_id ON spaces
  FOR EACH ROW
  EXECUTE FUNCTION validate_space_project();

-- Comments for documentation
COMMENT ON TABLE spaces IS 'Mid-level hierarchy: Spaces belong to Projects and contain Rooms';
COMMENT ON COLUMN spaces.code IS 'Auto-generated unique code (SPC-001, SPC-002, etc.)';
COMMENT ON COLUMN spaces.project_id IS 'Foreign key to parent project (ON DELETE RESTRICT)';
COMMENT ON COLUMN spaces.status IS 'Space status: active, inactive, maintenance, under_construction';
COMMENT ON COLUMN spaces.floor_level IS 'Floor or level identifier (e.g., "Ground Floor", "Level 2")';
COMMENT ON COLUMN spaces.area_sqm IS 'Area in square meters';
COMMENT ON COLUMN spaces.deleted_at IS 'Soft delete timestamp - NULL means active';