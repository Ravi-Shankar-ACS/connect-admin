// src/models/CommPolicy.model.ts
// Communication Policy data models and types

// ============================================
// TYPE DEFINITIONS
// ============================================

export type Protocol = 'MQTT' | 'HTTP' | 'WebSocket' | 'TCP';
export type AuthMode = 'OAuth2' | 'Certificates' | 'Token' | 'API_Key' | 'None';
export type PolicyStatus = 'Draft' | 'Active' | 'Deprecated';
export type CentricType = 'TOPIC' | 'PAYLOAD';

export interface ConnectionConstraints {
  timeout: number;
  keepAlive: number;
  retryLimit: number;
  retryDelay: number;
}

// ============================================
// CORE INTERFACE
// ============================================

export interface CommPolicy {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  image_url?: string;
  group_name: string;
  
  // Transport Configuration
  protocol: Protocol;
  auth_mode: AuthMode;
  firmware_controlled: boolean;
  
  // Topic/Endpoint Configuration
  centric_type: CentricType;
  
  // Topic-Centric
  topic?: string;
  message_structure?: string;
  need_confirmation: boolean;
  confirmation_structure?: string;
  
  // Payload-Centric
  payload_topics?: string[];
  payload_message_structure?: string;
  payload_confirmation_structure?: string;
  
  // Connection Constraints
  connection_constraints: ConnectionConstraints;
  
  // Status & Audit
  status: PolicyStatus;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  created_by_user_id?: string;
  updated_by_user_id?: string;
  version: number;
  
  // Computed Fields
  linked_item_types?: number;
}

// ============================================
// REQUEST DTOs
// ============================================

export interface CreateCommPolicyData {
  name: string;
  description?: string;
  icon?: string;
  image_url?: string;
  group_name: string;
  protocol: Protocol;
  auth_mode: AuthMode;
  firmware_controlled?: boolean;
  centric_type: CentricType;
  topic?: string;
  message_structure?: string;
  need_confirmation?: boolean;
  confirmation_structure?: string;
  payload_topics?: string[];
  payload_message_structure?: string;
  payload_confirmation_structure?: string;
  connection_constraints?: ConnectionConstraints;
  status?: PolicyStatus;
}

export interface UpdateCommPolicyData {
  name?: string;
  description?: string;
  icon?: string;
  image_url?: string;
  message_structure?: string;
  confirmation_structure?: string;
  payload_message_structure?: string;
  payload_confirmation_structure?: string;
  connection_constraints?: ConnectionConstraints;
  status?: PolicyStatus;
}

export interface LinkItemTypeData {
  item_type_id: string;
  is_default?: boolean;
  override_constraints?: ConnectionConstraints;
}

// ============================================
// QUERY & PAGINATION
// ============================================

export interface CommPolicyQuery {
  page?: number;
  limit?: number;
  status?: PolicyStatus;
  protocol?: Protocol;
  centric_type?: CentricType;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedCommPolicies {
  policies: CommPolicy[];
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
// UTILITY INTERFACES
// ============================================

export interface CommPolicyStats {
  total: number;
  active: number;
  draft: number;
  deprecated: number;
  byProtocol: Record<Protocol, number>;
  byCentricType: Record<CentricType, number>;
}

export interface CommPolicyDependencies {
  can_delete: boolean;
  linked_item_types: number;
  reasons: string[];
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

export const isValidProtocol = (protocol: string): protocol is Protocol => {
  return ['MQTT', 'HTTP', 'WebSocket', 'TCP'].includes(protocol);
};

export const isValidAuthMode = (auth: string): auth is AuthMode => {
  return ['OAuth2', 'Certificates', 'Token', 'API_Key', 'None'].includes(auth);
};

export const isValidPolicyStatus = (status: string): status is PolicyStatus => {
  return ['Draft', 'Active', 'Deprecated'].includes(status);
};

export const isValidCentricType = (type: string): type is CentricType => {
  return ['TOPIC', 'PAYLOAD'].includes(type);
};

export const isValidPolicyName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 255;
};

export const isValidGroupName = (name: string): boolean => {
  // Group name: lowercase, alphanumeric + underscores, 2-100 chars
  return /^[a-z][a-z0-9_]*$/.test(name) && name.length >= 2 && name.length <= 100;
};

export const generateGroupName = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .substring(0, 100);
};

export const isValidMessageStructure = (structure?: string): boolean => {
  if (!structure) return true;
  try {
    JSON.parse(structure);
    return true;
  } catch {
    return false;
  }
};

// ============================================
// CONSTANTS
// ============================================

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

export const DEFAULT_CONNECTION_CONSTRAINTS: ConnectionConstraints = {
  timeout: 30,
  keepAlive: 60,
  retryLimit: 3,
  retryDelay: 5
};

// ============================================
// ERROR MESSAGES
// ============================================

export enum CommPolicyError {
  NOT_FOUND = 'Communication Policy not found',
  NAME_EXISTS = 'Policy name already exists',
  GROUP_EXISTS = 'Group name already exists',
  INVALID_NAME = 'Policy name must be 2-255 characters',
  INVALID_GROUP = 'Group name must be lowercase alphanumeric with underscores, 2-100 chars',
  INVALID_PROTOCOL = 'Invalid protocol. Must be MQTT, HTTP, WebSocket, or TCP',
  INVALID_AUTH = 'Invalid authentication mode',
  INVALID_STATUS = 'Invalid status. Must be Draft, Active, or Deprecated',
  INVALID_CENTRIC = 'Invalid centric type. Must be TOPIC or PAYLOAD',
  INVALID_STRUCTURE = 'Message structure must be valid JSON',
  REQUIRED_TOPIC = 'Topic is required for topic-centric policies',
  REQUIRED_MESSAGE = 'Message structure is required',
  REQUIRED_PAYLOAD_TOPICS = 'At least one payload topic is required for payload-centric policies',
  IMMUTABLE_PROTOCOL = 'Cannot change protocol once policy is active or has linked item types',
  IMMUTABLE_AUTH = 'Cannot change authentication mode once policy is active or has linked item types',
  IMMUTABLE_GROUP = 'Cannot change group name once policy is active or has linked item types',
  HAS_DEPENDENCIES = 'Cannot delete policy with linked item types. Deprecate instead.',
  ADMIN_ONLY = 'Admin access required',
  ALREADY_LINKED = 'Policy already linked to this item type',
  LINK_NOT_FOUND = 'Link between policy and item type not found'
}