// src/models/Room.model.ts
// Data model and types for Room management

// ============================================
// ENUMS & CONSTANTS
// ============================================

export type RoomStatus = 'active' | 'inactive' | 'maintenance' | 'reserved';

export const ROOM_STATUSES: RoomStatus[] = ['active', 'inactive', 'maintenance', 'reserved'];

export const ROOM_TYPES = [
  'meeting',
  'office',
  'lab',
  'storage',
  'server_room',
  'conference',
  'workshop',
  'lobby',
  'cafeteria',
  'restroom',
  'utility',
  'other'
] as const;

export type RoomType = typeof ROOM_TYPES[number];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

// ============================================
// CORE INTERFACES
// ============================================

export interface Room {
  id: string;
  name: string;
  code: string;
  space_id: string;
  room_type?: RoomType | string;
  description?: string;
  capacity?: number;
  area_sqm?: number;
  status: RoomStatus;
  device_count: number;
  
  // Flexible data
  tags?: string[];
  metadata?: Record<string, any>;
  
  // Computed/joined fields (from views)
  space_name?: string;
  space_code?: string;
  space_floor_level?: string;
  space_status?: string;
  project_id?: string;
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

export interface CreateRoomData {
  name: string;
  space_id: string;
  room_type?: RoomType | string;
  description?: string;
  capacity?: number;
  area_sqm?: number;
  status?: RoomStatus;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateRoomData {
  name?: string;
  space_id?: string;
  room_type?: RoomType | string;
  description?: string;
  capacity?: number;
  area_sqm?: number;
  status?: RoomStatus;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface RoomQuery {
  page?: number;
  limit?: number;
  space_id?: string;
  project_id?: string;
  room_type?: RoomType | string;
  status?: RoomStatus;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'code' | 'room_type' | 'capacity';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
}

export interface PaginatedRooms {
  rooms: Room[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface RoomStats {
  total: number;
  byStatus: {
    active: number;
    inactive: number;
    maintenance: number;
    reserved: number;
  };
  byType: Record<string, number>;
  bySpace: Record<string, number>;
  byProject: Record<string, number>;
  totalCapacity: number;
  totalArea: number;
  totalDevices: number;
}

export interface RoomDependencies {
  hasDependencies: boolean;
  devices?: number;
}

export interface RoomHierarchy {
  room: Room;
  space: {
    id: string;
    name: string;
    code: string;
    floor_level?: string;
  };
  project: {
    id: string;
    name: string;
    code: string;
  };
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

export function isValidRoomStatus(status: any): status is RoomStatus {
  return ROOM_STATUSES.includes(status as RoomStatus);
}

export function isValidRoomType(type: any): boolean {
  if (type === null || type === undefined) return true;
  if (typeof type !== 'string') return false;
  return ROOM_TYPES.includes(type as RoomType) || type.length <= 100;
}

export function isValidRoomName(name: any): boolean {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 3 && trimmed.length <= 255;
}

export function isValidRoomCode(code: any): boolean {
  if (typeof code !== 'string') return false;
  return /^ROOM-[0-9]+$/.test(code);
}

export function isValidSpaceId(spaceId: any): boolean {
  if (typeof spaceId !== 'string') return false;
  // UUID v4 validation
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(spaceId);
}

export function isValidCapacity(capacity: any): boolean {
  if (capacity === null || capacity === undefined) return true;
  if (typeof capacity !== 'number') return false;
  return capacity > 0 && Number.isInteger(capacity);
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

export function generateRoomCode(lastCode?: string): string {
  if (!lastCode) return 'ROOM-001';
  
  const match = lastCode.match(/^ROOM-(\d+)$/);
  if (!match) return 'ROOM-001';
  
  const num = parseInt(match[1], 10) + 1;
  return `ROOM-${num.toString().padStart(3, '0')}`;
}

export function sanitizeRoomName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateCreateRoomData(data: CreateRoomData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || !isValidRoomName(data.name)) {
    errors.push('Room name must be between 3 and 255 characters');
  }

  if (!data.space_id || !isValidSpaceId(data.space_id)) {
    errors.push('Valid space ID is required');
  }

  if (data.status && !isValidRoomStatus(data.status)) {
    errors.push(`Status must be one of: ${ROOM_STATUSES.join(', ')}`);
  }

  if (data.room_type && !isValidRoomType(data.room_type)) {
    errors.push('Invalid room type');
  }

  if (data.capacity !== undefined && !isValidCapacity(data.capacity)) {
    errors.push('Capacity must be a positive integer');
  }

  if (data.area_sqm !== undefined && !isValidArea(data.area_sqm)) {
    errors.push('Area must be a positive number');
  }

  if (data.tags && !isValidTags(data.tags)) {
    errors.push('Tags must be an array of non-empty strings');
  }

  return { valid: errors.length === 0, errors };
}

export function validateUpdateRoomData(data: UpdateRoomData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (data.name !== undefined && !isValidRoomName(data.name)) {
    errors.push('Room name must be between 3 and 255 characters');
  }

  if (data.space_id !== undefined && !isValidSpaceId(data.space_id)) {
    errors.push('Valid space ID is required');
  }

  if (data.status !== undefined && !isValidRoomStatus(data.status)) {
    errors.push(`Status must be one of: ${ROOM_STATUSES.join(', ')}`);
  }

  if (data.room_type !== undefined && !isValidRoomType(data.room_type)) {
    errors.push('Invalid room type');
  }

  if (data.capacity !== undefined && !isValidCapacity(data.capacity)) {
    errors.push('Capacity must be a positive integer');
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

export class RoomError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'RoomError';
  }
}

export const RoomErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_NAME: 'DUPLICATE_NAME',
  DUPLICATE_CODE: 'DUPLICATE_CODE',
  HAS_DEPENDENCIES: 'HAS_DEPENDENCIES',
  SPACE_NOT_FOUND: 'SPACE_NOT_FOUND',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INVALID_STATUS: 'INVALID_STATUS',
  FOREIGN_KEY_VIOLATION: 'FOREIGN_KEY_VIOLATION',
} as const;