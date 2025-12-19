// parameter.util.ts
// Utility functions for parameter management - matches vendor.util.ts patterns

import {
  Parameter,
  VariableType,
  ParameterStatus,
  PinType,
  CreateParameterData,
  UpdateParameterData,
  ParameterError,
  VARIABLE_TYPES,
  PIN_TYPES,
  PARAMETER_STATUS
} from '../models/Parameter.model';

/**
 * Format parameter for API response
 * Similar to vendor.util.ts formatting functions
 */
export const formatParameterResponse = (parameter: any): Parameter => {
  if (!parameter) return parameter;

  // Ensure proper data types
  const formatted: any = { ...parameter };

  // Parse JSON fields if they're strings
  if (formatted.constant_value && typeof formatted.constant_value === 'string') {
    try {
      formatted.constant_value = JSON.parse(formatted.constant_value);
    } catch {
      // Keep as string if not valid JSON
    }
  }

  if (formatted.default_value && typeof formatted.default_value === 'string') {
    try {
      formatted.default_value = JSON.parse(formatted.default_value);
    } catch {
      // Keep as string if not valid JSON
    }
  }

  // Ensure enum_values is an array
  if (formatted.enum_values && !Array.isArray(formatted.enum_values)) {
    try {
      formatted.enum_values = JSON.parse(formatted.enum_values as string);
    } catch {
      formatted.enum_values = [];
    }
  }

  // Convert dates
  if (formatted.created_at) {
    formatted.created_at = new Date(formatted.created_at);
  }
  if (formatted.updated_at) {
    formatted.updated_at = new Date(formatted.updated_at);
  }
  if (formatted.deleted_at) {
    formatted.deleted_at = new Date(formatted.deleted_at);
  }
  if (formatted.linked_at) {
    formatted.linked_at = new Date(formatted.linked_at);
  }

  // Ensure numeric fields are numbers
  if (formatted.pin_count !== undefined) {
    formatted.pin_count = Number(formatted.pin_count);
  }
  if (formatted.range_min !== undefined) {
    formatted.range_min = Number(formatted.range_min);
  }
  if (formatted.range_max !== undefined) {
    formatted.range_max = Number(formatted.range_max);
  }
  if (formatted.vendor_count !== undefined) {
    formatted.vendor_count = Number(formatted.vendor_count);
  }
  if (formatted.version !== undefined) {
    formatted.version = Number(formatted.version);
  }

  // Ensure boolean fields are booleans
  if (formatted.is_constant !== undefined) {
    formatted.is_constant = Boolean(formatted.is_constant);
  }

  return formatted as Parameter;
};

/**
 * Sanitize parameter data for database insertion
 * Similar to vendor data sanitization
 */
export const sanitizeParameterData = (data: CreateParameterData | UpdateParameterData): any => {
  const sanitized: any = { ...data };

  // Trim string fields
  if (sanitized.name) {
    sanitized.name = sanitized.name.trim();
  }
  if (sanitized.key) {
    sanitized.key = sanitized.key.trim().toLowerCase();
  }
  if (sanitized.unit) {
    sanitized.unit = sanitized.unit.trim();
  }
  if (sanitized.validation_rules) {
    sanitized.validation_rules = sanitized.validation_rules.trim();
  }
  if (sanitized.description) {
    sanitized.description = sanitized.description.trim();
  }

  // Ensure proper data types
  if (sanitized.is_constant !== undefined) {
    sanitized.is_constant = Boolean(sanitized.is_constant);
  }
  if (sanitized.pin_count !== undefined) {
    sanitized.pin_count = Number(sanitized.pin_count);
  }
  if (sanitized.range_min !== undefined) {
    sanitized.range_min = Number(sanitized.range_min);
  }
  if (sanitized.range_max !== undefined) {
    sanitized.range_max = Number(sanitized.range_max);
  }

  // Convert enum_values to array if it's a string
  if (sanitized.enum_values && typeof sanitized.enum_values === 'string') {
    try {
      sanitized.enum_values = sanitized.enum_values
        .split(',')
        .map((v: string) => v.trim())
        .filter((v: string) => v.length > 0);
    } catch {
      sanitized.enum_values = [];
    }
  }

  return sanitized;
};

/**
 * Validate parameter creation data
 * Returns array of error messages
 */
export const validateCreateParameterData = (data: CreateParameterData): string[] => {
  const errors: string[] = [];

  // Required fields
  if (!data.name || data.name.trim().length === 0) {
    errors.push(ParameterError.INVALID_NAME);
  } else if (data.name.trim().length < 2 || data.name.trim().length > 255) {
    errors.push(ParameterError.INVALID_NAME);
  }

  if (!data.variable_type) {
    errors.push(ParameterError.INVALID_TYPE);
  } else if (!VARIABLE_TYPES.includes(data.variable_type)) {
    errors.push(ParameterError.INVALID_TYPE);
  }

  // Key validation
  if (data.key) {
    if (!/^[a-z][a-z0-9_]*$/.test(data.key)) {
      errors.push(ParameterError.INVALID_KEY);
    }
  }

  // Status validation
  if (data.status && !PARAMETER_STATUS.ACTIVE && !PARAMETER_STATUS.INACTIVE) {
    errors.push(ParameterError.INVALID_STATUS);
  }

  // Type-specific validation
  if (data.variable_type === 'ENUM') {
    if (!data.enum_element_type) {
      errors.push('Enum element type is required');
    }
    if (!data.enum_values || data.enum_values.length === 0) {
      errors.push('Enum values are required');
    }
  }

  if (data.variable_type === 'INTEGER_RANGE' || data.variable_type === 'FLOAT_RANGE') {
    if (data.range_min === undefined || data.range_max === undefined) {
      errors.push('Range min and max are required for range types');
    } else if (data.range_min >= data.range_max) {
      errors.push(ParameterError.INVALID_RANGE);
    }
  }

  // Pin type validation
  if (data.pin_type && !PIN_TYPES.includes(data.pin_type as PinType)) {
    errors.push('Invalid pin type');
  }

  return errors;
};

/**
 * Validate parameter update data
 * Returns array of error messages
 */
export const validateUpdateParameterData = (
  data: UpdateParameterData, 
  existing: Parameter
): string[] => {
  const errors: string[] = [];

  // Name validation
  if (data.name !== undefined) {
    if (!data.name.trim() || data.name.trim().length < 2 || data.name.trim().length > 255) {
      errors.push(ParameterError.INVALID_NAME);
    }
  }

  // Status validation
  if (data.status !== undefined && !PARAMETER_STATUS.ACTIVE && !PARAMETER_STATUS.INACTIVE) {
    errors.push(ParameterError.INVALID_STATUS);
  }

  // Range validation
  if (data.range_min !== undefined || data.range_max !== undefined) {
    const min = data.range_min !== undefined ? data.range_min : existing.range_min;
    const max = data.range_max !== undefined ? data.range_max : existing.range_max;
    
    if (min !== undefined && max !== undefined && min >= max) {
      errors.push(ParameterError.INVALID_RANGE);
    }
  }

  // Pin type validation
  if (data.pin_type && !PIN_TYPES.includes(data.pin_type as PinType)) {
    errors.push('Invalid pin type');
  }

  // variable_type should not exist in UpdateParameterData
  // If it does, it's an error (should use CreateParameterData instead)
  if ('variable_type' in data) {
    errors.push(ParameterError.TYPE_IMMUTABLE);
  }

  return errors;
};

/**
 * Generate parameter display name with type info
 * Used for UI display
 */
export const getParameterDisplayName = (parameter: Parameter): string => {
  if (!parameter) return '';
  
  const typeAbbr = getVariableTypeAbbreviation(parameter.variable_type);
  return `${parameter.name} (${typeAbbr}${parameter.unit ? `, ${parameter.unit}` : ''})`;
};

/**
 * Get abbreviation for variable type
 */
export const getVariableTypeAbbreviation = (type: VariableType): string => {
  const abbreviations: Record<VariableType, string> = {
    STRING: 'str',
    INTEGER: 'int',
    FLOAT: 'float',
    BOOLEAN: 'bool',
    ARRAY: 'arr',
    INTEGER_RANGE: 'int_range',
    FLOAT_RANGE: 'float_range',
    ENUM: 'enum',
    JSON: 'json'
  };
  
  return abbreviations[type] || type.toLowerCase();
};

/**
 * Get human-readable variable type name
 */
export const getVariableTypeDisplayName = (type: VariableType): string => {
  const displayNames: Record<VariableType, string> = {
    STRING: 'String',
    INTEGER: 'Integer',
    FLOAT: 'Float',
    BOOLEAN: 'Boolean',
    ARRAY: 'Array',
    INTEGER_RANGE: 'Integer Range',
    FLOAT_RANGE: 'Float Range',
    ENUM: 'Enum',
    JSON: 'JSON'
  };
  
  return displayNames[type] || type;
};

/**
 * Get human-readable pin type name
 */
export const getPinTypeDisplayName = (type: PinType): string => {
  const displayNames: Record<PinType, string> = {
    GPIO: 'GPIO',
    ANALOG: 'Analog',
    DIGITAL: 'Digital',
    PWM: 'PWM',
    I2C: 'I²C',
    SPI: 'SPI'
  };
  
  return displayNames[type] || type;
};

/**
 * Get human-readable status name
 */
export const getStatusDisplayName = (status: ParameterStatus): string => {
  return status === 'active' ? 'Active' : 'Inactive';
};

/**
 * Get CSS class for status badge (matching vendor UI)
 */
export const getStatusBadgeClass = (status: ParameterStatus): string => {
  return status === 'active' 
    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0'
    : 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0';
};

/**
 * Get CSS class for type badge
 */
export const getTypeBadgeClass = (type: VariableType): string => {
  const typeClasses: Record<VariableType, string> = {
    STRING: 'bg-blue-100 text-blue-800 border-blue-200',
    INTEGER: 'bg-green-100 text-green-800 border-green-200',
    FLOAT: 'bg-teal-100 text-teal-800 border-teal-200',
    BOOLEAN: 'bg-purple-100 text-purple-800 border-purple-200',
    ARRAY: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    INTEGER_RANGE: 'bg-orange-100 text-orange-800 border-orange-200',
    FLOAT_RANGE: 'bg-red-100 text-red-800 border-red-200',
    ENUM: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    JSON: 'bg-gray-100 text-gray-800 border-gray-200'
  };
  
  return typeClasses[type] || 'bg-gray-100 text-gray-800 border-gray-200';
};

/**
 * Format validation rules for display
 */
export const formatValidationRules = (rules: string | undefined): string => {
  if (!rules) return 'No validation rules';
  
  // Add bullet points or formatting based on content
  if (rules.includes('Range:')) {
    return `📏 ${rules}`;
  } else if (rules.includes('Enum:')) {
    return `🔢 ${rules}`;
  } else if (rules.includes('Regex:')) {
    return `🔍 ${rules}`;
  } else {
    return rules;
  }
};

/**
 * Get default value for parameter type
 */
export const getDefaultValueForType = (type: VariableType): any => {
  switch (type) {
    case 'STRING':
      return '';
    case 'INTEGER':
      return 0;
    case 'FLOAT':
      return 0.0;
    case 'BOOLEAN':
      return false;
    case 'ARRAY':
      return [];
    case 'JSON':
      return {};
    case 'ENUM':
      return null;
    case 'INTEGER_RANGE':
    case 'FLOAT_RANGE':
      return null;
    default:
      return null;
  }
};

/**
 * Check if parameter can be deleted
 * Based on dependencies and business rules
 */
export const canDeleteParameter = async (
  parameterId: string,
  checkDependencies: (id: string) => Promise<any>
): Promise<{ canDelete: boolean; reason?: string }> => {
  try {
    const dependencies = await checkDependencies(parameterId);
    
    if (dependencies.hasDependencies) {
      return {
        canDelete: false,
        reason: `Parameter is linked to ${dependencies.details.vendors} vendor(s)`
      };
    }
    
    return { canDelete: true };
  } catch (error) {
    return {
      canDelete: false,
      reason: 'Unable to check dependencies'
    };
  }
};

/**
 * Prepare parameter data for clone
 */
export const prepareParameterForClone = (
  source: Parameter,
  newName: string,
  newKey: string
): CreateParameterData => {
  return {
    name: newName,
    key: newKey,
    variable_type: source.variable_type,
    is_constant: source.is_constant,
    constant_value: source.constant_value,
    range_min: source.range_min,
    range_max: source.range_max,
    enum_element_type: source.enum_element_type,
    enum_values: source.enum_values ? [...source.enum_values] : undefined,
    pin_count: source.pin_count,
    pin_type: source.pin_type,
    unit: source.unit,
    validation_rules: source.validation_rules,
    default_value: source.default_value,
    description: source.description,
    status: 'active' // Clones are always active
  };
};

/**
 * Compare two parameters and get changed fields
 * Used for audit logging
 */
export const getChangedFields = (
  before: Partial<Parameter>,
  after: Partial<Parameter>
): string[] => {
  const changed: string[] = [];
  
  const fields: (keyof Parameter)[] = [
    'name', 'key', 'variable_type', 'is_constant',
    'constant_value', 'range_min', 'range_max',
    'enum_element_type', 'enum_values', 'pin_count',
    'pin_type', 'unit', 'validation_rules', 'default_value',
    'description', 'status'
  ];
  
  fields.forEach(field => {
    if (before[field] !== after[field]) {
      changed.push(field);
    }
  });
  
  return changed;
};

/**
 * Format parameter for export (CSV/Excel)
 */
export const formatParameterForExport = (parameter: Parameter): Record<string, any> => {
  return {
    'Parameter Name': parameter.name,
    'Key': parameter.key,
    'Data Type': getVariableTypeDisplayName(parameter.variable_type),
    'Unit': parameter.unit || '—',
    'Validation Rules': parameter.validation_rules || '—',
    'Default Value': parameter.default_value !== undefined 
      ? String(parameter.default_value) 
      : '—',
    'Constant': parameter.is_constant ? 'Yes' : 'No',
    'Status': getStatusDisplayName(parameter.status),
    'Description': parameter.description || '—',
    'Vendors': parameter.vendor_count || 0,
    'Created At': parameter.created_at.toISOString().split('T')[0],
    'Updated At': parameter.updated_at.toISOString().split('T')[0]
  };
};

/**
 * Parse parameter from import data
 */
export const parseParameterFromImport = (data: Record<string, any>): CreateParameterData => {
  // Map CSV/Excel columns to parameter fields
  const parameterData: CreateParameterData = {
    name: data['Parameter Name'] || data['Name'] || '',
    variable_type: (data['Data Type'] || 'STRING').toUpperCase() as VariableType,
    is_constant: data['Constant'] === 'Yes' || data['Constant'] === 'true',
    unit: data['Unit'] || undefined,
    validation_rules: data['Validation Rules'] || undefined,
    description: data['Description'] || undefined,
    status: (data['Status'] || 'active').toLowerCase() as ParameterStatus
  };

  // Parse default value based on type
  if (data['Default Value'] && data['Default Value'] !== '—') {
    const type = parameterData.variable_type;
    const value = data['Default Value'];
    
    try {
      switch (type) {
        case 'INTEGER':
          parameterData.default_value = parseInt(value, 10);
          break;
        case 'FLOAT':
          parameterData.default_value = parseFloat(value);
          break;
        case 'BOOLEAN':
          parameterData.default_value = value === 'true' || value === '1';
          break;
        case 'ARRAY':
        case 'JSON':
          parameterData.default_value = JSON.parse(value);
          break;
        default:
          parameterData.default_value = value;
      }
    } catch {
      parameterData.default_value = value;
    }
  }

  return parameterData;
};

/**
 * Generate parameter documentation
 */
export const generateParameterDocumentation = (parameter: Parameter): string => {
  const lines: string[] = [];
  
  lines.push(`# ${parameter.name}`);
  lines.push('');
  lines.push(`**Key:** \`${parameter.key}\``);
  lines.push(`**Type:** ${getVariableTypeDisplayName(parameter.variable_type)}`);
  
  if (parameter.unit) {
    lines.push(`**Unit:** ${parameter.unit}`);
  }
  
  if (parameter.validation_rules) {
    lines.push(`**Validation:** ${parameter.validation_rules}`);
  }
  
  if (parameter.default_value !== undefined) {
    lines.push(`**Default:** ${JSON.stringify(parameter.default_value)}`);
  }
  
  if (parameter.description) {
    lines.push('');
    lines.push('## Description');
    lines.push(parameter.description);
  }
  
  if (parameter.vendor_count && parameter.vendor_count > 0) {
    lines.push('');
    lines.push(`**Used by:** ${parameter.vendor_count} vendor(s)`);
  }
  
  return lines.join('\n');
};

// Export all utilities
export default {
  formatParameterResponse,
  sanitizeParameterData,
  validateCreateParameterData,
  validateUpdateParameterData,
  getParameterDisplayName,
  getVariableTypeAbbreviation,
  getVariableTypeDisplayName,
  getPinTypeDisplayName,
  getStatusDisplayName,
  getStatusBadgeClass,
  getTypeBadgeClass,
  formatValidationRules,
  getDefaultValueForType,
  canDeleteParameter,
  prepareParameterForClone,
  getChangedFields,
  formatParameterForExport,
  parseParameterFromImport,
  generateParameterDocumentation
};