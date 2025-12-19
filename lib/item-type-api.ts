// lib/item-type-api.ts - COMPLETE INTEGRATION VERSION
import { api } from './api';

// ============================================
// TYPE DEFINITIONS (Backend Format)
// ============================================

export interface ItemType {
  id: string;
  name: string;
  vendor_id: string;
  vendor_name?: string;
  vendor_code?: string;
  description?: string;
  image_url?: string;
  synonyms: string[];
  status: 'active' | 'inactive' | 'locked';
  default_communication_policy_id?: string;
  default_messaging_policy_id?: string;
  parameters_count: number;
  items_count: number;  // Backend uses items_count (NOT devices)
  created_at: string;
  updated_at: string;
  version: number;
}

export interface ItemTypeParameter {
  id: string;
  name: string;
  key: string;
  variable_type: string;
  is_required: boolean;
  default_value?: any;
  display_order: number;
}

export interface CreateItemTypeRequest {
  name: string;
  vendor_id: string;
  description?: string;
  image_url?: string;
  synonyms?: string[];
  default_communication_policy_id?: string;
  default_messaging_policy_id?: string;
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
  status?: 'active' | 'inactive' | 'locked';
}

export interface ItemTypeQuery {
  page?: number;
  limit?: number;
  status?: 'active' | 'inactive' | 'locked' | 'all';
  vendor_id?: string;
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at';
  sortOrder?: 'asc' | 'desc';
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

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ============================================
// UI TYPE DEFINITIONS (Frontend Format)
// ============================================

export interface UIItemType {
  id: string;
  name: string;
  itemCode?: string;
  description?: string;
  vendor: string;         // Vendor name as string
  vendorId: string;
  vendorCode?: string;
  status: 'Active' | 'Inactive' | 'Locked';  // Capitalized
  defaultCommPolicy?: string;
  defaultMsgPolicy?: string;
  parametersCount: number;
  devicesCount: number;   // Maps to items_count (frontend shows as devices)
  synonyms: string[];
  tags?: string[];        // Alias for synonyms
  icon?: string;          // Alias for image_url
  image?: string;
  createdAt: string;
  updatedAt?: string;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function handleItemTypeAPIError(error: any): string {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unexpected error occurred';
}

// ============================================
// TRANSFORM FUNCTIONS (Backend ↔ Frontend)
// ============================================

/**
 * Transform backend ItemType to frontend UIItemType
 */
export function transformItemTypeForUI(itemType: ItemType): UIItemType {
  return {
    id: itemType.id,
    name: itemType.name,
    itemCode: itemType.vendor_code || undefined,
    description: itemType.description || '',
    vendor: itemType.vendor_name || 'Unknown',
    vendorId: itemType.vendor_id,
    vendorCode: itemType.vendor_code,
    status: itemType.status === 'active' ? 'Active' 
          : itemType.status === 'locked' ? 'Locked' 
          : 'Inactive',
    defaultCommPolicy: itemType.default_communication_policy_id || undefined,
    defaultMsgPolicy: itemType.default_messaging_policy_id || undefined,
    parametersCount: itemType.parameters_count || 0,
    devicesCount: itemType.items_count || 0,  // IMPORTANT: items_count → devicesCount
    synonyms: itemType.synonyms || [],
    tags: itemType.synonyms || [],  // Alias
    icon: itemType.image_url,
    image: itemType.image_url,
    createdAt: new Date(itemType.created_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }),
    updatedAt: itemType.updated_at ? new Date(itemType.updated_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }) : undefined
  };
}

/**
 * Transform frontend form data to backend CreateItemTypeRequest
 */
export function transformCreateRequestToBackend(formData: any): CreateItemTypeRequest {
  return {
    name: formData.name?.trim(),
    vendor_id: formData.vendor || formData.vendorId,
    description: formData.description?.trim() || undefined,
    image_url: formData.image || formData.icon || undefined,
    synonyms: formData.tags || formData.synonyms || [],
    default_communication_policy_id: formData.communicationPolicy || formData.defaultCommPolicy || undefined,
    default_messaging_policy_id: formData.messagingPolicy || formData.defaultMsgPolicy || undefined,
    parameters: formData.parameters || []
  };
}

/**
 * Transform frontend form data to backend UpdateItemTypeRequest
 */
export function transformUpdateRequestToBackend(formData: any): UpdateItemTypeRequest {
  const updates: UpdateItemTypeRequest = {};
  
  if (formData.name !== undefined) {
    updates.name = formData.name?.trim();
  }
  
  if (formData.description !== undefined) {
    updates.description = formData.description?.trim() || undefined;
  }
  
  if (formData.image || formData.icon) {
    updates.image_url = formData.image || formData.icon || undefined;
  }
  
  if (formData.tags || formData.synonyms) {
    updates.synonyms = formData.tags || formData.synonyms || [];
  }
  
  if (formData.communicationPolicy || formData.defaultCommPolicy) {
    updates.default_communication_policy_id = formData.communicationPolicy || formData.defaultCommPolicy || undefined;
  }
  
  if (formData.messagingPolicy || formData.defaultMsgPolicy) {
    updates.default_messaging_policy_id = formData.messagingPolicy || formData.defaultMsgPolicy || undefined;
  }
  
  if (formData.status) {
    // Convert capitalized status to lowercase
    updates.status = formData.status === 'Active' ? 'active' 
                   : formData.status === 'Inactive' ? 'inactive' 
                   : 'locked';
  }
  
  return updates;
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Get all item types with pagination and filters
 */
export async function getItemTypes(query: ItemTypeQuery = {}): Promise<ApiResponse<{
  item_types: ItemType[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
}>> {
  try {
    const params = new URLSearchParams();
    
    if (query.page) params.append('page', query.page.toString());
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.status && query.status !== 'all') {
      // Convert capitalized to lowercase if needed
      const status = query.status.toLowerCase() as 'active' | 'inactive' | 'locked';
      params.append('status', status);
    }
    if (query.vendor_id) params.append('vendor_id', query.vendor_id);
    if (query.search) params.append('search', query.search);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);

    const endpoint = `/api/item-types${params.toString() ? `?${params.toString()}` : ''}`;
    return await api.get(endpoint);
  } catch (error) {
    console.error('Get item types error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Get item type by ID with full details including parameters
 */
export async function getItemTypeById(id: string): Promise<ApiResponse<ItemType & {
  parameters: ItemTypeParameter[];
}>> {
  try {
    return await api.get(`/api/item-types/${id}`);
  } catch (error) {
    console.error('Get item type by ID error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Create new item type
 */
export async function createItemType(formData: any): Promise<ApiResponse<ItemType>> {
  try {
    const payload = transformCreateRequestToBackend(formData);
    
    console.log('[ItemType API] Creating item type:', payload);
    
    return await api.post('/api/item-types', payload);
  } catch (error) {
    console.error('Create item type error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Update item type
 */
export async function updateItemType(id: string, formData: any): Promise<ApiResponse<ItemType>> {
  try {
    const payload = transformUpdateRequestToBackend(formData);
    
    console.log('[ItemType API] Updating item type:', id, payload);
    
    return await api.put(`/api/item-types/${id}`, payload);
  } catch (error) {
    console.error('Update item type error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Delete item type (soft delete by default)
 */
export async function deleteItemType(id: string, permanent: boolean = false): Promise<ApiResponse> {
  try {
    const url = permanent ? `/api/item-types/${id}?permanent=true` : `/api/item-types/${id}`;
    return await api.delete(url);
  } catch (error) {
    console.error('Delete item type error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Deactivate item type
 */
export async function deactivateItemType(id: string): Promise<ApiResponse<ItemType>> {
  try {
    return await api.post(`/api/item-types/${id}/deactivate`);
  } catch (error) {
    console.error('Deactivate item type error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Activate item type
 */
export async function activateItemType(id: string): Promise<ApiResponse<ItemType>> {
  try {
    return await api.post(`/api/item-types/${id}/activate`);
  } catch (error) {
    console.error('Activate item type error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Check item type dependencies
 */
export async function checkItemTypeDependencies(id: string): Promise<ApiResponse<ItemTypeDependencies>> {
  try {
    return await api.get(`/api/item-types/${id}/dependencies`);
  } catch (error) {
    console.error('Check dependencies error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Get item type statistics
 */
export async function getItemTypeStats(): Promise<ApiResponse<ItemTypeStats>> {
  try {
    return await api.get('/api/item-types/stats/all');
  } catch (error) {
    console.error('Get item type stats error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Get linked parameters for an item type
 */
export async function getLinkedParameters(itemTypeId: string): Promise<ApiResponse<{
  parameters: ItemTypeParameter[];
}>> {
  try {
    return await api.get(`/api/item-types/${itemTypeId}/parameters`);
  } catch (error) {
    console.error('Get linked parameters error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Link parameters to item type
 */
export async function linkParameters(itemTypeId: string, parameters: Array<{
  parameter_id: string;
  is_required?: boolean;
  default_value?: any;
  display_order?: number;
}>): Promise<ApiResponse> {
  try {
    return await api.post(`/api/item-types/${itemTypeId}/parameters`, { parameters });
  } catch (error) {
    console.error('Link parameters error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

/**
 * Unlink parameter from item type
 */
export async function unlinkParameter(itemTypeId: string, parameterId: string): Promise<ApiResponse> {
  try {
    return await api.delete(`/api/item-types/${itemTypeId}/parameters/${parameterId}`);
  } catch (error) {
    console.error('Unlink parameter error:', error);
    return {
      success: false,
      error: handleItemTypeAPIError(error)
    };
  }
}

// ============================================
// BULK OPERATIONS
// ============================================

/**
 * Bulk activate item types
 */
export async function bulkActivateItemTypes(ids: string[]): Promise<ApiResponse> {
  const results = [];
  
  for (const id of ids) {
    const result = await activateItemType(id);
    results.push({ id, success: result.success });
  }
  
  const successCount = results.filter(r => r.success).length;
  
  return {
    success: successCount > 0,
    message: `Activated ${successCount} of ${ids.length} item types`
  };
}

/**
 * Bulk deactivate item types
 */
export async function bulkDeactivateItemTypes(ids: string[]): Promise<ApiResponse> {
  const results = [];
  
  for (const id of ids) {
    const result = await deactivateItemType(id);
    results.push({ id, success: result.success });
  }
  
  const successCount = results.filter(r => r.success).length;
  
  return {
    success: successCount > 0,
    message: `Deactivated ${successCount} of ${ids.length} item types`
  };
}

/**
 * Bulk delete item types
 */
export async function bulkDeleteItemTypes(ids: string[]): Promise<ApiResponse> {
  const results = [];
  
  for (const id of ids) {
    const result = await deleteItemType(id);
    results.push({ id, success: result.success });
  }
  
  const successCount = results.filter(r => r.success).length;
  
  return {
    success: successCount > 0,
    message: `Deleted ${successCount} of ${ids.length} item types`
  };
}

// Export everything
export const itemTypeAPI = {
  getItemTypes,
  getItemTypeById,
  createItemType,
  updateItemType,
  deleteItemType,
  deactivateItemType,
  activateItemType,
  checkItemTypeDependencies,
  getItemTypeStats,
  getLinkedParameters,
  linkParameters,
  unlinkParameter,
  bulkActivateItemTypes,
  bulkDeactivateItemTypes,
  bulkDeleteItemTypes,
  transformItemTypeForUI,
  transformCreateRequestToBackend,
  transformUpdateRequestToBackend,
  handleItemTypeAPIError
};

export default itemTypeAPI;