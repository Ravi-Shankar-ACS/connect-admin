// /lib/types.ts
// Base API Response
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta; 
}

// Pagination Metadata
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponseData {
  user: {
    id: string;
    email: string;
    full_name: string;
    role: string;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    accessExpiresAt: string;
    refreshExpiresAt: string;
  };
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponseData {
  accessToken: string;
  expiresAt: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

// ============================================
// VENDOR TYPES (Existing - Unchanged)
// ============================================

export interface Vendor {
  id: string;
  name: string;
  code: string;
  description?: string;
  industry: string;
  status: 'active' | 'inactive' | 'pending';
  auth_type?: string;
  client_id?: string;
  parameter_count?: number;
  device_count?: number;
  last_sync?: string;
  created_at: string;
  updated_at?: string;
  is_active?: boolean;
  deleted_at?: string;
}

export interface VendorCreateRequest {
  name: string;
  industry: string;
  description?: string;
  code?: string;
  status?: string;
}

export interface VendorUpdateRequest {
  name?: string;
  description?: string;
  industry?: string;
  status?: string;
}

export interface VendorAuthConfig {
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none';
  api_key_name?: string;
  api_key_value_encrypted?: string;
  is_enabled?: boolean;
}

export interface VendorDependencies {
  hasDependencies: boolean;
  parameters?: number;
  devices?: number;
  syncHistory?: number;
}

export interface VendorStats {
  total: number;
  byStatus: {
    active: number;
    inactive: number;
    pending: number;
  };
  byIndustry: Record<string, number>;
}

export interface PaginatedVendorResponse {
  vendors: Vendor[];
  pagination: PaginationMeta;
}

// For frontend UI - transformed vendor data
export interface UIVendor {
  id: string;
  name: string;
  code: string;
  status: 'active' | 'inactive' | 'pending';
  authType: string;
  clientId?: string;
  parameters: number;  // Changed to match modal usage
  devices: number;     // Changed to match modal usage
  createdAt: string;
  lastSync: string;
  industry: string;
  description?: string;
  updatedAt?: string;
}

// ============================================
// PARAMETER TYPES (New - Added)
// ============================================

export type ParameterVariableType = 
  | 'STRING'
  | 'INTEGER'
  | 'FLOAT'
  | 'BOOLEAN'
  | 'ARRAY'
  | 'INTEGER_RANGE'
  | 'FLOAT_RANGE'
  | 'ENUM'
  | 'JSON';

export type ParameterStatus = 'active' | 'inactive';
export type PinType = 'GPIO' | 'ANALOG' | 'DIGITAL' | 'PWM' | 'I2C' | 'SPI';
export type EnumElementType = 'STRING' | 'NUMBER' | 'BOOLEAN';

// Backend Parameter Interface (matches database)
export interface Parameter {
  id: string;
  name: string;
  key: string;
  variable_type: ParameterVariableType;
  is_constant: boolean;
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_element_type?: EnumElementType;
  enum_values?: string[];
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string;
  status: ParameterStatus;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  version: number;
  created_by_user_id?: string;
  updated_by_user_id?: string;
  vendor_count?: number; // Computed field
}

// Frontend UI Parameter Interface (matches components)
export interface UIParameter {
  id: string;
  name: string;
  key: string;
  dataType: ParameterVariableType; // Maps to variable_type
  isConstant: boolean; // Maps to is_constant
  constantValue?: any; // Maps to constant_value
  rangeMin?: number; // Maps to range_min
  rangeMax?: number; // Maps to range_max
  enumElementType?: EnumElementType; // Maps to enum_element_type
  enumValues?: string[]; // Maps to enum_values
  pinCount?: number; // Maps to pin_count
  pinType?: PinType; // Maps to pin_type
  unit?: string;
  validationRules?: string; // Maps to validation_rules
  defaultValue?: any; // Maps to default_value
  description?: string;
  status: ParameterStatus;
  createdAt: string; // Formatted date
  updatedAt?: string; // Formatted date
  vendorCount: number; // Maps to vendor_count
}

// Parameter Request Interfaces
export interface CreateParameterRequest {
  name: string;
  key?: string;
  variable_type: ParameterVariableType;
  is_constant?: boolean;
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_element_type?: EnumElementType;
  enum_values?: string[];
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string;
  status?: ParameterStatus;
  vendor_id?: string; // For immediate linking after creation
}

export interface UpdateParameterRequest {
  name?: string;
  is_constant?: boolean;
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_values?: string[];
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string;
  status?: ParameterStatus;
}

export interface CloneParameterRequest {
  name: string;
  key: string;
}

export interface LinkVendorRequest {
  vendor_id: string;
  is_required?: boolean;
  default_value?: any;
  validation_rules?: any;
  display_order?: number;
}

// Parameter Response Interfaces
export interface PaginatedParametersResponse {
  parameters: Parameter[];
  pagination: PaginationMeta;
}

export interface ParameterStats {
  total: number;
  byStatus: Record<ParameterStatus, number>;
  byType: Record<ParameterVariableType, number>;
}

export interface ParameterDependencies {
  hasDependencies: boolean;
  details: {
    vendors: number;
    vendor_parameters: number;
  };
  linked_vendors: Array<{
    id: string;
    name: string;
    code: string;
    status: string;
    linked_at: string;
  }>;
}

// Parameter Query Interface
export interface ParameterQuery {
  page?: number;
  limit?: number;
  status?: ParameterStatus;
  variable_type?: ParameterVariableType;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'key';
  sortOrder?: 'asc' | 'desc';
}

// UI Table Row Interface
export interface ParameterTableRow {
  id: string;
  name: string;
  key: string;
  dataType: string;
  unit?: string;
  validationRules?: string;
  vendorCount: number;
  defaultValue?: any;
  createdAt: string;
  isConstant: boolean;
  status: ParameterStatus;
}

// Toast Notification
export interface ToastNotification {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

// ============================================
// CONSTANTS (New - Added)
// ============================================

export const VARIABLE_TYPES: ParameterVariableType[] = [
  'STRING', 'INTEGER', 'FLOAT', 'BOOLEAN', 'ARRAY',
  'INTEGER_RANGE', 'FLOAT_RANGE', 'ENUM', 'JSON'
];

export const PIN_TYPES: PinType[] = ['GPIO', 'ANALOG', 'DIGITAL', 'PWM', 'I2C', 'SPI'];

export const PARAMETER_STATUSES: ParameterStatus[] = ['active', 'inactive'];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

// ============================================
// ERROR MESSAGES (Extended)
// ============================================

export const ParameterErrorMessages = {
  // Validation Errors
  INVALID_NAME: 'Parameter name must be 2-255 characters',
  INVALID_KEY: 'Parameter key must be lowercase snake_case (letters, numbers, underscores) starting with a letter',
  INVALID_TYPE: 'Invalid variable type',
  INVALID_STATUS: 'Invalid status. Must be "active" or "inactive"',
  INVALID_RANGE: 'Range min must be less than max',
  INVALID_ENUM: 'Enum requires element type and at least one value',
  
  // Business Logic Errors
  KEY_EXISTS: 'Parameter key already exists',
  NAME_EXISTS: 'Parameter name already exists',
  HAS_DEPENDENCIES: 'Parameter cannot be deleted because it has dependencies',
  TYPE_IMMUTABLE: 'Variable type cannot be changed while parameter is linked to vendors',
  KEY_IMMUTABLE: 'Parameter key cannot be changed while parameter is linked to vendors',
  
  // API Errors
  NOT_FOUND: 'Parameter not found',
  UNAUTHORIZED: 'Unauthorized access',
  ADMIN_ONLY: 'This action requires admin privileges',
  SERVER_ERROR: 'Server error occurred',
  NETWORK_ERROR: 'Network connection failed',
} as const;

// ============================================
// UTILITY FUNCTIONS (New - Added)
// ============================================

/**
 * Format date from ISO string to UI display format
 */
export const formatDateForUI = (isoString: string): string => {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return isoString;
  }
};

/**
 * Transform backend parameter to UI parameter
 */
export const transformParameterToUI = (param: Parameter): UIParameter => ({
  id: param.id,
  name: param.name,
  key: param.key,
  dataType: param.variable_type,
  isConstant: param.is_constant,
  constantValue: param.constant_value,
  rangeMin: param.range_min,
  rangeMax: param.range_max,
  enumElementType: param.enum_element_type,
  enumValues: param.enum_values,
  pinCount: param.pin_count,
  pinType: param.pin_type,
  unit: param.unit,
  validationRules: param.validation_rules,
  defaultValue: param.default_value,
  description: param.description,
  status: param.status,
  createdAt: formatDateForUI(param.created_at),
  updatedAt: param.updated_at ? formatDateForUI(param.updated_at) : undefined,
  vendorCount: param.vendor_count || 0,
});

/**
 * Transform UI parameter to backend parameter (for updates)
 */
export const transformUIToParameter = (uiParam: Partial<UIParameter>): Partial<Parameter> => ({
  name: uiParam.name,
  key: uiParam.key,
  variable_type: uiParam.dataType,
  is_constant: uiParam.isConstant,
  constant_value: uiParam.constantValue,
  range_min: uiParam.rangeMin,
  range_max: uiParam.rangeMax,
  enum_element_type: uiParam.enumElementType,
  enum_values: uiParam.enumValues,
  pin_count: uiParam.pinCount,
  pin_type: uiParam.pinType,
  unit: uiParam.unit,
  validation_rules: uiParam.validationRules,
  default_value: uiParam.defaultValue,
  description: uiParam.description,
  status: uiParam.status,
});

// ============================================
// VALIDATION FUNCTIONS (New - Added)
// ============================================

export const isValidVariableType = (type: string): type is ParameterVariableType => {
  return VARIABLE_TYPES.includes(type as ParameterVariableType);
};

export const isValidParameterStatus = (status: string): status is ParameterStatus => {
  return PARAMETER_STATUSES.includes(status as ParameterStatus);
};

export const isValidPinType = (type: string): type is PinType => {
  return PIN_TYPES.includes(type as PinType);
};

export const isValidEnumElementType = (type: string): type is EnumElementType => {
  return type === 'STRING' || type === 'NUMBER' || type === 'BOOLEAN';
};

export const validateParameterKey = (key: string): boolean => {
  return /^[a-z][a-z0-9_]*$/.test(key);
};

export const validateParameterName = (name: string): boolean => {
  const trimmed = name?.trim();
  return !!trimmed && trimmed.length >= 2 && trimmed.length <= 255;
};


export interface Project {
  id: string
  name: string
  code: string
  description?: string
  location?: string
  status: 'active' | 'inactive' | 'planning' | 'completed' | 'on_hold'
  image_url?: string
  image_hash?: string
  image_size_bytes?: number
  image_mime_type?: string
  tags?: string[]
  metadata?: Record<string, any>
  space_count?: number
  room_count?: number
  created_by?: string
  created_at: string
  updated_at?: string
  deleted_at?: string
}

export interface ProjectCreateRequest {
  name: string
  description?: string
  location?: string
  status?: 'active' | 'inactive' | 'planning' | 'completed' | 'on_hold'
  image_url?: string
  image_hash?: string
  image_size_bytes?: number
  image_mime_type?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export interface ProjectUpdateRequest {
  name?: string
  description?: string
  location?: string
  status?: 'active' | 'inactive' | 'planning' | 'completed' | 'on_hold'
  image_url?: string
  image_hash?: string
  image_size_bytes?: number
  image_mime_type?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export interface ProjectStats {
  total: number
  byStatus: {
    active: number
    inactive: number
    planning: number
    completed: number
    on_hold: number
  }
  byLocation: Record<string, number>
  totalSpaces: number
  totalRooms: number
}

export interface ProjectDependencies {
  hasDependencies: boolean
  spaces?: number
  rooms?: number
}

export interface ProjectHierarchy {
  project: Project
  spaces: Array<{
    id: string
    name: string
    code: string
    room_count: number
  }>
}

// ============================================
// SPACE TYPES
// ============================================

export interface Space {
  id: string
  name: string
  code: string
  project_id: string
  description?: string
  floor_level?: string
  area_sqm?: number
  status: 'active' | 'inactive' | 'maintenance' | 'under_construction'
  tags?: string[]
  metadata?: Record<string, any>
  room_count?: number
  project_name?: string
  project_code?: string
  project_status?: string
  created_at: string
  updated_at?: string
  deleted_at?: string
}

export interface SpaceCreateRequest {
  name: string
  project_id: string
  description?: string
  floor_level?: string
  area_sqm?: number
  status?: 'active' | 'inactive' | 'maintenance' | 'under_construction'
  tags?: string[]
  metadata?: Record<string, any>
}

export interface SpaceUpdateRequest {
  name?: string
  project_id?: string
  description?: string
  floor_level?: string
  area_sqm?: number
  status?: 'active' | 'inactive' | 'maintenance' | 'under_construction'
  tags?: string[]
  metadata?: Record<string, any>
}

export interface SpaceStats {
  total: number
  byStatus: {
    active: number
    inactive: number
    maintenance: number
    under_construction: number
  }
  byProject: Record<string, number>
  byFloorLevel: Record<string, number>
  totalRooms: number
  totalArea: number
}

export interface SpaceDependencies {
  hasDependencies: boolean
  rooms?: number
}

// ============================================
// ROOM TYPES
// ============================================

export interface Room {
  id: string
  name: string
  code: string
  space_id: string
  room_type?: string
  description?: string
  capacity?: number
  area_sqm?: number
  status: 'active' | 'inactive' | 'maintenance' | 'reserved'
  device_count: number
  tags?: string[]
  metadata?: Record<string, any>
  space_name?: string
  space_code?: string
  space_floor_level?: string
  space_status?: string
  project_id?: string
  project_name?: string
  project_code?: string
  project_status?: string
  created_at: string
  updated_at?: string
  deleted_at?: string
}

export interface RoomCreateRequest {
  name: string
  space_id: string
  room_type?: string
  description?: string
  capacity?: number
  area_sqm?: number
  status?: 'active' | 'inactive' | 'maintenance' | 'reserved'
  tags?: string[]
  metadata?: Record<string, any>
}

export interface RoomUpdateRequest {
  name?: string
  space_id?: string
  room_type?: string
  description?: string
  capacity?: number
  area_sqm?: number
  status?: 'active' | 'inactive' | 'maintenance' | 'reserved'
  tags?: string[]
  metadata?: Record<string, any>
}

export interface RoomStats {
  total: number
  byStatus: {
    active: number
    inactive: number
    maintenance: number
    reserved: number
  }
  byType: Record<string, number>
  bySpace: Record<string, number>
  byProject: Record<string, number>
  totalCapacity: number
  totalArea: number
  totalDevices: number
}

export interface RoomDependencies {
  hasDependencies: boolean
  devices?: number
}

export interface RoomHierarchy {
  room: Room
  space: {
    id: string
    name: string
    code: string
    floor_level?: string
  }
  project: {
    id: string
    name: string
    code: string
  }
}





// ============================================
// ERROR HANDLING
// ============================================

export interface APIError {
  success: boolean;
  error: string;
  message: string;
}

// Existing error handling function (from vendor-api.ts) - keep at bottom
export const handleAPIError = (error: any): string => {
  console.error('API Error:', error);
  
  if (error?.response?.status === 409) {
    return "A vendor with this name or code already exists. Please use a different name or code.";
  }
  
  if (error?.response?.status === 400) {
    return "Invalid data provided. Please check your input and try again.";
  }
  
  if (error?.response?.status === 401) {
    return "Authentication failed. Please login again.";
  }
  
  if (error?.response?.status === 403) {
    return "You don't have permission to perform this action.";
  }
  
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  
  if (error?.message?.includes('Network Error') || error?.message?.includes('Failed to fetch')) {
    return "Network error. Please check your connection and try again.";
  }
  
  return "An unexpected error occurred. Please try again.";
};