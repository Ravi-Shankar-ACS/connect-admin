// src/models/Space.model.ts
// Data model and types for Space management

// ============================================
// ENUMS & CONSTANTS
// ============================================

export type SpaceStatus = 'active' | 'inactive' | 'maintenance' | 'under_construction';

export const SPACE_STATUSES: SpaceStatus[] = ['active', 'inactive', 'maintenance', 'under_construction'];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

// ============================================
// CORE INTERFACES
// ============================================

export interface Space {
  id: string;
  name: string;
  code: string;
  project_id: string;
  description?: string;
  floor_level?: string;
  area_sqm?: number;
  status: SpaceStatus;
  
  // Flexible data
  tags?: string[];
  metadata?: Record<string, any>;
  
  // Computed/joined fields (from views)
  room_count?: number;
  project_name?: string;
  project_code?: string;
  project_status?: string;
  
  // Audit fields
  created_at: string;
  updated_at?: string;
  deleted_at?: string;
}

// ============================================
// REQUEST/RESPONSE INTERFACES
// ============================================

export interface CreateSpaceData {
  name: string;
  project_id: string;
  description?: string;
  floor_level?: string;
  area_sqm?: number;
  status?: SpaceStatus;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateSpaceData {
  name?: string;
  project_id?: string;
  description?: string;
  floor_level?: string;
  area_sqm?: number;
  status?: SpaceStatus;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface SpaceQuery {
  page?: number;
  limit?: number;
  project_id?: string;
  status?: SpaceStatus;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'code' | 'floor_level';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
  floor_level?: string;
}

export interface PaginatedSpaces {
  spaces: Space[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface SpaceStats {
  total: number;
  byStatus: {
    active: number;
    inactive: number;
    maintenance: number;
    under_construction: number;
  };
  byProject: Record<string, number>;
  byFloorLevel: Record<string, number>;
  totalRooms: number;
  totalArea: number;
}

export interface SpaceDependencies {
  hasDependencies: boolean;
  rooms?: number;
}

export interface SpaceWithRooms {
  space: Space;
  rooms: Array<{
    id: string;
    name: string;
    code: string;
    room_type?: string;
    status: string;
  }>;
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

export function isValidSpaceStatus(status: any): status is SpaceStatus {
  return SPACE_STATUSES.includes(status as SpaceStatus);
}

export function isValidSpaceName(name: any): boolean {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 3 && trimmed.length <= 255;
}

export function isValidSpaceCode(code: any): boolean {
  if (typeof code !== 'string') return false;
  return /^SPC-[0-9]+$/.test(code);
}

export function isValidProjectId(projectId: any): boolean {
  if (typeof projectId !== 'string') return false;
  // UUID v4 validation
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(projectId);
}

export function isValidArea(area: any): boolean {
  if (area === null || area === undefined) return true;
  if (typeof area !== 'number') return false;
  return area > 0;
}

export function isValidTags(tags: any): boolean {
  if (!Array.isArray(tags)) return false;
  return tags.every(tag => typeof tag === 'string' && tag.trim().length > 0);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function generateSpaceCode(lastCode?: string): string {
  if (!lastCode) return 'SPC-001';
  
  const match = lastCode.match(/^SPC-(\d+)$/);
  if (!match) return 'SPC-001';
  
  const num = parseInt(match[1], 10) + 1;
  return `SPC-${num.toString().padStart(3, '0')}`;
}

export function sanitizeSpaceName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateCreateSpaceData(data: CreateSpaceData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || !isValidSpaceName(data.name)) {
    errors.push('Space name must be between 3 and 255 characters');
  }

  if (!data.project_id || !isValidProjectId(data.project_id)) {
    errors.push('Valid project ID is required');
  }

  if (data.status && !isValidSpaceStatus(data.status)) {
    errors.push(`Status must be one of: ${SPACE_STATUSES.join(', ')}`);
  }

  if (data.area_sqm !== undefined && !isValidArea(data.area_sqm)) {
    errors.push('Area must be a positive number');
  }

  if (data.tags && !isValidTags(data.tags)) {
    errors.push('Tags must be an array of non-empty strings');
  }

  return { valid: errors.length === 0, errors };
}

export function validateUpdateSpaceData(data: UpdateSpaceData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (data.name !== undefined && !isValidSpaceName(data.name)) {
    errors.push('Space name must be between 3 and 255 characters');
  }

  if (data.project_id !== undefined && !isValidProjectId(data.project_id)) {
    errors.push('Valid project ID is required');
  }

  if (data.status !== undefined && !isValidSpaceStatus(data.status)) {
    errors.push(`Status must be one of: ${SPACE_STATUSES.join(', ')}`);
  }

  if (data.area_sqm !== undefined && !isValidArea(data.area_sqm)) {
    errors.push('Area must be a positive number');
  }

  if (data.tags !== undefined && !isValidTags(data.tags)) {
    errors.push('Tags must be an array of non-empty strings');
  }

  return { valid: errors.length === 0, errors };
}

// ============================================
// ERROR HANDLING
// ============================================

export class SpaceError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'SpaceError';
  }
}

export const SpaceErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_NAME: 'DUPLICATE_NAME',
  DUPLICATE_CODE: 'DUPLICATE_CODE',
  HAS_DEPENDENCIES: 'HAS_DEPENDENCIES',
  PROJECT_NOT_FOUND: 'PROJECT_NOT_FOUND',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INVALID_STATUS: 'INVALID_STATUS',
  FOREIGN_KEY_VIOLATION: 'FOREIGN_KEY_VIOLATION',
} as const;