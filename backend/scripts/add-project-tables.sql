-- Migration: Create projects table
-- Description: Projects are the top-level entity in the hierarchy

-- Drop existing objects if any
DROP VIEW IF EXISTS projects_with_counts CASCADE;
DROP TABLE IF EXISTS projects CASCADE;

-- Create projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  location VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  
  -- Image support
  image_url TEXT,
  image_hash VARCHAR(64),
  image_size_bytes INTEGER,
  image_mime_type VARCHAR(100),
  
  -- Flexible data
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  
  -- Audit fields
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  -- Constraints
  CONSTRAINT chk_project_status CHECK (status IN ('active', 'inactive', 'planning', 'completed', 'on_hold')),
  CONSTRAINT chk_project_name_length CHECK (char_length(name) >= 3 AND char_length(name) <= 255),
  CONSTRAINT chk_project_code_format CHECK (code ~ '^PROJ-[0-9]+$')
);

-- Create indexes for performance
CREATE INDEX idx_projects_status ON projects(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_projects_name ON projects(name) WHERE deleted_at IS NULL;
CREATE INDEX idx_projects_code ON projects(code);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at);
CREATE INDEX idx_projects_tags ON projects USING gin(tags);

-- Create unique partial index for active project names (soft delete support)
CREATE UNIQUE INDEX idx_projects_unique_name ON projects(LOWER(name)) WHERE deleted_at IS NULL;

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER trigger_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_projects_updated_at();

-- Function to generate next project code
CREATE OR REPLACE FUNCTION generate_project_code()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  new_code TEXT;
BEGIN
  -- Get the highest existing number from project codes
  SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 'PROJ-([0-9]+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM projects;
  
  -- Format as PROJ-001, PROJ-002, etc.
  new_code := 'PROJ-' || LPAD(next_num::TEXT, 3, '0');
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE projects IS 'Top-level hierarchy: Projects contain Spaces';
COMMENT ON COLUMN projects.code IS 'Auto-generated unique code (PROJ-001, PROJ-002, etc.)';
COMMENT ON COLUMN projects.status IS 'Project status: active, inactive, planning, completed, on_hold';
COMMENT ON COLUMN projects.tags IS 'Array of tags for categorization and filtering';
COMMENT ON COLUMN projects.metadata IS 'Flexible JSONB field for additional project data';
COMMENT ON COLUMN projects.deleted_at IS 'Soft delete timestamp - NULL means active';