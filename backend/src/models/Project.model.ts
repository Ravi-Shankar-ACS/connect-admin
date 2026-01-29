// src/models/Project.model.ts
// Data model and types for Project management

// ============================================
// ENUMS & CONSTANTS
// ============================================

export type ProjectStatus = 'active' | 'inactive' | 'planning' | 'completed' | 'on_hold';

export const PROJECT_STATUSES: ProjectStatus[] = ['active', 'inactive', 'planning', 'completed', 'on_hold'];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

// ============================================
// CORE INTERFACES
// ============================================

export interface Project {
  id: string;
  name: string;
  code: string;
  description?: string;
  location?: string;
  status: ProjectStatus;
  
  // Image fields
  image_url?: string;
  image_hash?: string;
  image_size_bytes?: number;
  image_mime_type?: string;
  
  // Flexible data
  tags?: string[];
  metadata?: Record<string, any>;
  
  // Computed fields (from views)
  space_count?: number;
  room_count?: number;
  
  // Audit fields
  created_by?: string;
  created_at: string;
  updated_at?: string;
  deleted_at?: string;
}

// ============================================
// REQUEST/RESPONSE INTERFACES
// ============================================

export interface CreateProjectData {
  name: string;
  description?: string;
  location?: string;
  status?: ProjectStatus;
  image_url?: string;
  image_hash?: string;
  image_size_bytes?: number;
  image_mime_type?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  location?: string;
  status?: ProjectStatus;
  image_url?: string;
  image_hash?: string;
  image_size_bytes?: number;
  image_mime_type?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface ProjectQuery {
  page?: number;
  limit?: number;
  status?: ProjectStatus;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'code';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
  location?: string;
}

export interface PaginatedProjects {
  projects: Project[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface ProjectStats {
  total: number;
  byStatus: {
    active: number;
    inactive: number;
    planning: number;
    completed: number;
    on_hold: number;
  };
  byLocation: Record<string, number>;
  totalSpaces: number;
  totalRooms: number;
}

export interface ProjectDependencies {
  hasDependencies: boolean;
  spaces?: number;
  rooms?: number;
}

export interface ProjectHierarchy {
  project: Project;
  spaces: Array<{
    id: string;
    name: string;
    code: string;
    room_count: number;
  }>;
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

export function isValidProjectStatus(status: any): status is ProjectStatus {
  return PROJECT_STATUSES.includes(status as ProjectStatus);
}

export function isValidProjectName(name: any): boolean {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 3 && trimmed.length <= 255;
}

export function isValidProjectCode(code: any): boolean {
  if (typeof code !== 'string') return false;
  return /^PROJ-[0-9]+$/.test(code);
}

export function isValidLocation(location: any): boolean {
  if (location === null || location === undefined) return true;
  if (typeof location !== 'string') return false;
  return location.trim().length <= 255;
}

export function isValidTags(tags: any): boolean {
  if (!Array.isArray(tags)) return false;
  return tags.every(tag => typeof tag === 'string' && tag.trim().length > 0);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function generateProjectCode(lastCode?: string): string {
  if (!lastCode) return 'PROJ-001';
  
  const match = lastCode.match(/^PROJ-(\d+)$/);
  if (!match) return 'PROJ-001';
  
  const num = parseInt(match[1], 10) + 1;
  return `PROJ-${num.toString().padStart(3, '0')}`;
}

export function sanitizeProjectName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateCreateProjectData(data: CreateProjectData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || !isValidProjectName(data.name)) {
    errors.push('Project name must be between 3 and 255 characters');
  }

  if (data.status && !isValidProjectStatus(data.status)) {
    errors.push(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`);
  }

  if (data.location && !isValidLocation(data.location)) {
    errors.push('Location must not exceed 255 characters');
  }

  if (data.tags && !isValidTags(data.tags)) {
    errors.push('Tags must be an array of non-empty strings');
  }

  return { valid: errors.length === 0, errors };
}

export function validateUpdateProjectData(data: UpdateProjectData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (data.name !== undefined && !isValidProjectName(data.name)) {
    errors.push('Project name must be between 3 and 255 characters');
  }

  if (data.status !== undefined && !isValidProjectStatus(data.status)) {
    errors.push(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`);
  }

  if (data.location !== undefined && !isValidLocation(data.location)) {
    errors.push('Location must not exceed 255 characters');
  }

  if (data.tags !== undefined && !isValidTags(data.tags)) {
    errors.push('Tags must be an array of non-empty strings');
  }

  return { valid: errors.length === 0, errors };
}

// ============================================
// ERROR HANDLING
// ============================================

export class ProjectError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'ProjectError';
  }
}

export const ProjectErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_NAME: 'DUPLICATE_NAME',
  DUPLICATE_CODE: 'DUPLICATE_CODE',
  HAS_DEPENDENCIES: 'HAS_DEPENDENCIES',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INVALID_STATUS: 'INVALID_STATUS',
  FOREIGN_KEY_VIOLATION: 'FOREIGN_KEY_VIOLATION',
} as const;