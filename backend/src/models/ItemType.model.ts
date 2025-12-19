// src/models/ItemType.model.ts

// ============================================
// TYPE DEFINITIONS
// ============================================

export type ItemTypeStatus = 'active' | 'inactive' | 'locked';

export type ItemStatus = 'available' | 'provisioned' | 'deployed' | 'retired';

// ============================================
// INTERFACES - Backend (Database)
// ============================================

export interface ItemType {
  id: string;
  name: string;
  vendor_id: string;
  description?: string;
  image_url?: string;
  image_hash?: string;
  synonyms: string[];
  default_communication_policy_id?: string;
  default_messaging_policy_id?: string;
  status: ItemTypeStatus;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
  created_by_user_id?: string;
  updated_by_user_id?: string;
}

export interface ItemTypeParameter {
  item_type_id: string;
  parameter_id: string;
  is_required: boolean;
  default_value?: any;
  validation_override?: any;
  display_order: number;
  group_name?: string;
  linked_at: Date;
  linked_by_user_id?: string;
}

export interface Item {
  id: string;
  item_type_id: string;
  vendor_id: string;
  serial_number?: string;
  batch_id?: string;
  comm_policy_override_id?: string;
  msg_policy_override_id?: string;
  parameter_values?: any;
  status: ItemStatus;
  created_at: Date;
  updated_at: Date;
  created_by_user_id?: string;
}

export interface ItemTypeAuditLog {
  id: string;
  item_type_id: string;
  action: string;
  user_id?: string;
  user_email?: string;
  before_state?: any;
  after_state?: any;
  changed_fields?: string[];
  parameter_id?: string;
  policy_id?: string;
  vendor_id?: string;
  created_at: Date;
}

// ============================================
// REQUEST INTERFACES
// ============================================

export interface CreateItemTypeRequest {
  name: string;
  vendor_id: string;
  description?: string;
  image_url?: string;
  synonyms?: string[];
  default_communication_policy_id?: string;
  default_messaging_policy_id?: string;
  // ⭐ NEW: Optional parameter linking during creation
  parameters?: Array<{
    parameter_id: string;
    is_required?: boolean;
    default_value?: any;
    display_order?: number;
  }>;
}

export interface UpdateItemTypeRequest {
  name?: string;
  description?: string;
  image_url?: string;
  synonyms?: string[];
  default_communication_policy_id?: string;
  default_messaging_policy_id?: string;
  status?: ItemTypeStatus;
}

export interface LinkParametersRequest {
  parameters: Array<{
    parameter_id: string;
    is_required?: boolean;
    default_value?: any;
    display_order?: number;
  }>;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

export interface ItemTypeWithCounts extends ItemType {
  vendor_name?: string;
  vendor_code?: string;
  parameters_count: number;
  items_count: number;
  devices_count?: number;
}

export interface ItemTypeDetail extends ItemTypeWithCounts {
  parameters: Array<{
    id: string;
    name: string;
    key: string;
    variable_type: string;
    is_required: boolean;
    default_value?: any;
    display_order: number;
  }>;
}

export interface ItemTypeStats {
  total: number;
  by_status: {
    active: number;
    inactive: number;
    locked: number;
  };
  by_vendor: Array<{
    vendor_id: string;
    vendor_name: string;
    count: number;
  }>;
}

export interface ItemTypeDependencies {
  has_dependencies: boolean;
  details: {
    items_count: number;
    devices_count: number;
  };
  can_delete: boolean;
  must_deactivate: boolean;
}

// ============================================
// QUERY INTERFACES
// ============================================

export interface ItemTypeQuery {
  page?: number;
  limit?: number;
  status?: ItemTypeStatus | 'all';
  vendor_id?: string;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedItemTypesResponse {
  item_types: ItemTypeWithCounts[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

// ============================================
// VALIDATION HELPERS
// ============================================

export function isValidItemTypeStatus(status: string): boolean {
  return ['active', 'inactive', 'locked'].includes(status);
}

export function isValidItemStatus(status: string): boolean {
  return ['available', 'provisioned', 'deployed', 'retired'].includes(status);
}

// ============================================
// ERROR MESSAGES
// ============================================

export const ItemTypeError = {
  NOT_FOUND: 'Item type not found',
  VENDOR_NOT_FOUND: 'Vendor not found',
  VENDOR_NOT_ACTIVE: 'Vendor is not active',
  PARAMETER_NOT_FOUND: 'Parameter not found',
  DUPLICATE_NAME: 'Item type with this name already exists for this vendor',
  LOCKED: 'Cannot modify locked item type',
  HAS_ITEMS: 'Cannot delete item type with active items',
  INVALID_STATUS: 'Invalid item type status',
  NAME_TOO_SHORT: 'Item type name must be at least 2 characters',
  VENDOR_REQUIRED: 'Vendor is required',
  ADMIN_ONLY: 'Only administrators can perform this action'
};