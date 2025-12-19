// Parameter.model.ts - FIXED VERSION
// Complete parameter model matching Vendor.model.ts patterns

// ============================================
// TYPES & ENUMS
// ============================================

export type VariableType = 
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

// ============================================
// MAIN PARAMETER INTERFACE
// ============================================

export interface Parameter {
  // Core Fields
  id: string;
  name: string;
  key: string;
  variable_type: VariableType;
  is_constant: boolean;
  
  // Value Configuration
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_element_type?: EnumElementType;
  enum_values?: string[];
  
  // Advanced Configuration
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string; // ADDED: Missing field from frontend
  
  // Status & Lifecycle
  status: ParameterStatus;
  
  // Metadata (matches vendor pattern exactly)
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
  
  // Audit Fields (matches vendor pattern)
  created_by_user_id?: string;
  updated_by_user_id?: string;
  
  // Computed/Relationship Fields
  vendor_count?: number;
  linked_vendors?: Array<{
    id: string;
    name: string;
    status: string;
    linked_at: Date;
  }>;
}

// ============================================
// REQUEST INTERFACES
// ============================================

export interface CreateParameterData {
  // Required Fields
  name: string;
  key?: string; // Optional - will be generated from name if not provided
  
  // Type Configuration
  variable_type: VariableType;
  is_constant?: boolean;
  
  // Value Configuration (type-specific)
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_element_type?: EnumElementType;
  enum_values?: string[];
  
  // Advanced Configuration
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string; // ADDED
  
  // Status
  status?: ParameterStatus;
}

export interface UpdateParameterData {
  // Core Fields
  name?: string;
  is_constant?: boolean;
  
  // Value Configuration
  constant_value?: any;
  range_min?: number;
  range_max?: number;
  enum_values?: string[];
  
  // Advanced Configuration
  pin_count?: number;
  pin_type?: PinType;
  unit?: string;
  validation_rules?: string;
  default_value?: any;
  description?: string; // ADDED
  
  // Status
  status?: ParameterStatus;
}

export interface CloneParameterData {
  name: string;
  key: string;
}

export interface LinkVendorData {
  vendor_id: string;
  is_required?: boolean;
  default_value?: any;
  validation_rules?: any;
  display_order?: number;
}

export interface UnlinkVendorData {
  vendor_id: string;
}

// ============================================
// RESPONSE & QUERY INTERFACES
// ============================================

export interface ParameterQuery {
  page?: number;
  limit?: number;
  status?: ParameterStatus;
  variable_type?: VariableType;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'key';
  sortOrder?: 'asc' | 'desc';
}

export interface ParameterStats {
  total: number;
  byStatus: Record<ParameterStatus, number>;
  byType: Record<VariableType, number>;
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
    linked_at: Date;
  }>;
}

export interface PaginatedParameters {
  parameters: Parameter[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// ============================================
// VALIDATION FUNCTIONS (matching vendor pattern)
// ============================================

export const isValidVariableType = (type: string): type is VariableType => {
  const validTypes: VariableType[] = [
    'STRING', 'INTEGER', 'FLOAT', 'BOOLEAN', 'ARRAY',
    'INTEGER_RANGE', 'FLOAT_RANGE', 'ENUM', 'JSON'
  ];
  return validTypes.includes(type as VariableType);
};

export const isValidParameterStatus = (status: string): status is ParameterStatus => {
  return status === 'active' || status === 'inactive';
};

export const isValidPinType = (type: string): type is PinType => {
  const validTypes: PinType[] = ['GPIO', 'ANALOG', 'DIGITAL', 'PWM', 'I2C', 'SPI'];
  return validTypes.includes(type as PinType);
};

export const isValidEnumElementType = (type: string): type is EnumElementType => {
  return type === 'STRING' || type === 'NUMBER' || type === 'BOOLEAN';
};

// ============================================
// HELPER FUNCTIONS (matching vendor pattern)
// ============================================

/**
 * Generate parameter key from name (snake_case)
 * Matches pattern: ^[a-z][a-z0-9_]*$
 */
export const generateParameterKey = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')          // Remove special characters
    .replace(/\s+/g, '_')                  // Replace spaces with underscores
    .replace(/_+/g, '_')                   // Remove duplicate underscores
    .replace(/^_+|_+$/g, '')               // Remove leading/trailing underscores
    .substring(0, 100);                    // Truncate to max length
};

/**
 * Validate parameter key format
 */
export const isValidParameterKey = (key: string): boolean => {
  return /^[a-z][a-z0-9_]*$/.test(key);
};

/**
 * Validate parameter name
 */
export const isValidParameterName = (name: string): boolean => {
  const trimmed = name?.trim();
  return !!trimmed && trimmed.length >= 2 && trimmed.length <= 255;
};

/**
 * Validate range values
 */
export const isValidRange = (min?: number, max?: number): boolean => {
  if (min === undefined || max === undefined) return true;
  return min < max;
};

/**
 * Validate enum values
 */
export const isValidEnum = (
  elementType?: EnumElementType,
  values?: string[]
): boolean => {
  if (!elementType || !values) return true;
  if (values.length === 0) return false;
  
  // Validate based on element type
  if (elementType === 'NUMBER') {
    return values.every(v => !isNaN(Number(v)));
  }
  if (elementType === 'BOOLEAN') {
    const validBooleans = ['true', 'false', 'TRUE', 'FALSE'];
    return values.every(v => validBooleans.includes(v));
  }
  
  return true; // STRING accepts anything
};

/**
 * Validate constant value based on type
 */
export const isValidConstantValue = (
  value: any,
  variableType: VariableType
): boolean => {
  if (value === null || value === undefined) return true;
  
  switch (variableType) {
    case 'STRING':
      return typeof value === 'string';
    case 'INTEGER':
      return Number.isInteger(Number(value));
    case 'FLOAT':
      return !isNaN(Number(value));
    case 'BOOLEAN':
      return typeof value === 'boolean' || value === 'true' || value === 'false';
    case 'ARRAY':
      return Array.isArray(value);
    case 'JSON':
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    default:
      return true;
  }
};

// ============================================
// TYPE GUARDS
// ============================================

export const isCreateParameterData = (data: any): data is CreateParameterData => {
  return data && 
         typeof data.name === 'string' &&
         isValidParameterName(data.name) &&
         typeof data.variable_type === 'string' &&
         isValidVariableType(data.variable_type);
};

export const isUpdateParameterData = (data: any): data is UpdateParameterData => {
  if (!data) return false;
  
  // Check name if provided
  if (data.name !== undefined && !isValidParameterName(data.name)) {
    return false;
  }
  
  // Check status if provided
  if (data.status !== undefined && !isValidParameterStatus(data.status)) {
    return false;
  }
  
  // Check variable_type cannot be changed in update
  if (data.variable_type !== undefined) {
    return false;
  }
  
  return true;
};

// ============================================
// DEFAULT VALUES & CONSTANTS
// ============================================

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

export const PARAMETER_STATUS = {
  ACTIVE: 'active' as ParameterStatus,
  INACTIVE: 'inactive' as ParameterStatus,
};

export const VARIABLE_TYPES: VariableType[] = [
  'STRING', 'INTEGER', 'FLOAT', 'BOOLEAN', 'ARRAY',
  'INTEGER_RANGE', 'FLOAT_RANGE', 'ENUM', 'JSON'
];

export const PIN_TYPES: PinType[] = ['GPIO', 'ANALOG', 'DIGITAL', 'PWM', 'I2C', 'SPI'];

// ============================================
// ERROR MESSAGES (matching vendor pattern)
// ============================================

export const ParameterError = {
  // Validation Errors
  INVALID_NAME: 'Parameter name must be 2-255 characters',
  INVALID_KEY: 'Parameter key must be lowercase snake_case (letters, numbers, underscores) starting with a letter',
  INVALID_TYPE: 'Invalid variable type',
  INVALID_STATUS: 'Invalid status. Must be "active" or "inactive"',
  INVALID_RANGE: 'Range min must be less than max',
  INVALID_ENUM: 'Enum requires element type and at least one value',
  INVALID_CONSTANT: 'Constant value is invalid for the specified type',
  
  // Business Logic Errors
  KEY_EXISTS: 'Parameter key already exists',
  NAME_EXISTS: 'Parameter name already exists',
  HAS_DEPENDENCIES: 'Parameter cannot be deleted because it has dependencies',
  TYPE_IMMUTABLE: 'Variable type cannot be changed while parameter is linked to vendors',
  KEY_IMMUTABLE: 'Parameter key cannot be changed while parameter is linked to vendors',
  
  // Not Found
  NOT_FOUND: 'Parameter not found',
  
  // Permission Errors
  UNAUTHORIZED: 'Unauthorized access',
  ADMIN_ONLY: 'This action requires admin privileges',
} as const;

// ============================================
// ALIASES FOR BACKWARD COMPATIBILITY
// ============================================

// Alias interfaces to match naming convention used in imports
export type CreateParameterRequest = CreateParameterData;
export type UpdateParameterRequest = UpdateParameterData;
export type CloneParameterRequest = CloneParameterData;
export type LinkVendorRequest = LinkVendorData;
export type UnlinkVendorRequest = UnlinkVendorData;
