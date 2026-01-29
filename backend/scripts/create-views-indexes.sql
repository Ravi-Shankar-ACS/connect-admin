-- Migration: Create computed views and additional indexes
-- Description: Views for efficient querying with pre-computed counts and hierarchy

-- ============================================
-- VIEW 1: Projects with counts
-- ============================================
CREATE OR REPLACE VIEW projects_with_counts AS
SELECT 
  p.id,
  p.name,
  p.code,
  p.description,
  p.location,
  p.status,
  p.image_url,
  p.image_hash,
  p.image_size_bytes,
  p.image_mime_type,
  p.tags,
  p.metadata,
  p.created_by,
  p.created_at,
  p.updated_at,
  p.deleted_at,
  COUNT(DISTINCT s.id) as space_count,
  COUNT(DISTINCT r.id) as room_count
FROM projects p
LEFT JOIN spaces s ON p.id = s.project_id AND s.deleted_at IS NULL
LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
WHERE p.deleted_at IS NULL
GROUP BY p.id;

COMMENT ON VIEW projects_with_counts IS 'Projects with computed space and room counts';

-- ============================================
-- VIEW 2: Spaces with counts and project info
-- ============================================
CREATE OR REPLACE VIEW spaces_with_counts AS
SELECT 
  s.id,
  s.name,
  s.code,
  s.project_id,
  s.description,
  s.floor_level,
  s.area_sqm,
  s.status,
  s.tags,
  s.metadata,
  s.created_at,
  s.updated_at,
  s.deleted_at,
  p.name as project_name,
  p.code as project_code,
  p.status as project_status,
  COUNT(r.id) as room_count
FROM spaces s
INNER JOIN projects p ON s.project_id = p.id
LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
WHERE s.deleted_at IS NULL
GROUP BY s.id, p.id, p.name, p.code, p.status;

COMMENT ON VIEW spaces_with_counts IS 'Spaces with computed room counts and parent project info';

-- ============================================
-- VIEW 3: Rooms with full hierarchy
-- ============================================
CREATE OR REPLACE VIEW rooms_with_hierarchy AS
SELECT 
  r.id,
  r.name,
  r.code,
  r.space_id,
  r.room_type,
  r.description,
  r.capacity,
  r.area_sqm,
  r.status,
  r.device_count,
  r.tags,
  r.metadata,
  r.created_at,
  r.updated_at,
  r.deleted_at,
  s.name as space_name,
  s.code as space_code,
  s.floor_level as space_floor_level,
  s.status as space_status,
  p.id as project_id,
  p.name as project_name,
  p.code as project_code,
  p.status as project_status
FROM rooms r
INNER JOIN spaces s ON r.space_id = s.id
INNER JOIN projects p ON s.project_id = p.id
WHERE r.deleted_at IS NULL;

COMMENT ON VIEW rooms_with_hierarchy IS 'Rooms with full parent hierarchy (space and project info)';

-- ============================================
-- VIEW 4: Complete hierarchy statistics
-- ============================================
CREATE OR REPLACE VIEW hierarchy_statistics AS
SELECT 
  p.id as project_id,
  p.name as project_name,
  p.code as project_code,
  p.status as project_status,
  COUNT(DISTINCT s.id) as total_spaces,
  COUNT(DISTINCT r.id) as total_rooms,
  SUM(COALESCE(s.area_sqm, 0)) as total_space_area,
  SUM(COALESCE(r.area_sqm, 0)) as total_room_area,
  SUM(COALESCE(r.capacity, 0)) as total_capacity,
  SUM(r.device_count) as total_devices
FROM projects p
LEFT JOIN spaces s ON p.id = s.project_id AND s.deleted_at IS NULL
LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
WHERE p.deleted_at IS NULL
GROUP BY p.id, p.name, p.code, p.status;

COMMENT ON VIEW hierarchy_statistics IS 'Aggregated statistics across the full hierarchy';

-- ============================================
-- Additional composite indexes for complex queries
-- ============================================

-- Index for filtering spaces by project and status
CREATE INDEX idx_spaces_project_status ON spaces(project_id, status) WHERE deleted_at IS NULL;

-- Index for filtering rooms by space and status
CREATE INDEX idx_rooms_space_status ON rooms(space_id, status) WHERE deleted_at IS NULL;

-- Index for filtering rooms by type and status
CREATE INDEX idx_rooms_type_status ON rooms(room_type, status) WHERE deleted_at IS NULL;

-- Index for full-text search on project names and descriptions
CREATE INDEX idx_projects_search ON projects USING gin(to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(description, ''))) WHERE deleted_at IS NULL;

-- Index for full-text search on space names and descriptions
CREATE INDEX idx_spaces_search ON spaces USING gin(to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(description, ''))) WHERE deleted_at IS NULL;

-- Index for full-text search on room names and descriptions
CREATE INDEX idx_rooms_search ON rooms USING gin(to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(description, ''))) WHERE deleted_at IS NULL;

-- ============================================
-- Function to get full room path (Project > Space > Room)
-- ============================================
CREATE OR REPLACE FUNCTION get_room_path(room_id UUID)
RETURNS TEXT AS $$
DECLARE
  room_path TEXT;
BEGIN
  SELECT CONCAT(p.name, ' > ', s.name, ' > ', r.name)
  INTO room_path
  FROM rooms r
  INNER JOIN spaces s ON r.space_id = s.id
  INNER JOIN projects p ON s.project_id = p.id
  WHERE r.id = room_id AND r.deleted_at IS NULL;
  
  RETURN COALESCE(room_path, 'Room not found');
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_room_path IS 'Returns full hierarchical path for a room (Project > Space > Room)';

-- ============================================
-- Function to check if project can be deleted
-- ============================================
CREATE OR REPLACE FUNCTION can_delete_project(project_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  space_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO space_count
  FROM spaces
  WHERE project_id = $1 AND deleted_at IS NULL;
  
  RETURN space_count = 0;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION can_delete_project IS 'Checks if project has no active spaces (safe to delete)';

-- ============================================
-- Function to check if space can be deleted
-- ============================================
CREATE OR REPLACE FUNCTION can_delete_space(space_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  room_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO room_count
  FROM rooms
  WHERE space_id = $1 AND deleted_at IS NULL;
  
  RETURN room_count = 0;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION can_delete_space IS 'Checks if space has no active rooms (safe to delete)';

-- ============================================
-- Function to check if room can be deleted
-- ============================================
CREATE OR REPLACE FUNCTION can_delete_room(room_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  device_count INTEGER;
BEGIN
  SELECT device_count INTO device_count
  FROM rooms
  WHERE id = $1 AND deleted_at IS NULL;
  
  RETURN COALESCE(device_count, 0) = 0;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION can_delete_room IS 'Checks if room has no devices (safe to delete, prepared for future)';