// lib/comm-policy-api.ts
import { api } from './api'

// ============================================================================
// TYPES - Frontend to Backend Mapping
// ============================================================================

// Frontend Type (what your UI components use - EXACT match from screenshot)
export interface CommPolicy {
  id: string
  name: string
  icon: string
  imageUrl?: string
  groupName: string
  firmwareControlled: boolean
  itemType: string
  protocol: "MQTT" | "HTTP" | "WEBSOCKET" | "TCP"
  messageFormat: "JSON" | "ARRAY" // Only these 2 options from dropdown
  centricType: "TOPIC" | "PAYLOAD"
  topic?: string
  messageStructure?: string
  needConfirmation: boolean
  confirmationStructure?: string
  payloadTopics?: string[]
  payloadMessageStructure?: string
  payloadConfirmationStructure?: string
  status: "Active" | "Draft" | "Deprecated"
  linkedItems: number
  version: string
  description: string
  createdAt: string
  updatedAt?: string
}

// Backend Type (what API returns)
interface BackendCommPolicy {
  id: string
  name: string
  description?: string
  icon?: string
  image_url?: string
  group_name: string
  protocol: string
  auth_mode: string
  firmware_controlled: boolean
  centric_type: "TOPIC" | "PAYLOAD"
  topic?: string
  message_structure?: string
  need_confirmation: boolean
  confirmation_structure?: string
  payload_topics?: string[]
  payload_message_structure?: string
  payload_confirmation_structure?: string
  connection_constraints: {
    timeout: number
    keepAlive: number
    retryLimit: number
    retryDelay: number
  }
  status: string
  created_at: string
  updated_at: string
  deleted_at?: string
  created_by_user_id?: string
  updated_by_user_id?: string
  version: number
  linked_item_types?: number
}

// API Response Types
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

interface PaginatedResponse<T> {
  success: boolean
  data: {
    policies: T[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasNext: boolean
      hasPrevious: boolean
    }
  }
}

interface StatsResponse {
  success: boolean
  data: {
    total: number
    active: number
    draft: number
    deprecated: number
    byProtocol: Record<string, number>
    byCentricType: Record<string, number>
  }
}

// ============================================================================
// TRANSFORMATION FUNCTIONS
// ============================================================================

/**
 * Transform backend response to frontend format
 */
function transformToFrontend(backend: BackendCommPolicy): CommPolicy {
  return {
    id: backend.id,
    name: backend.name,
    icon: backend.icon || 'radio',
    imageUrl: backend.image_url,
    groupName: backend.group_name,
    firmwareControlled: backend.firmware_controlled,
    itemType: '', // Not stored in backend, managed via junction table
    protocol: backend.protocol.toUpperCase() as CommPolicy['protocol'],
    messageFormat: deriveMessageFormat(backend), // Derive JSON or ARRAY
    centricType: backend.centric_type,
    topic: backend.topic,
    messageStructure: backend.message_structure,
    needConfirmation: backend.need_confirmation,
    confirmationStructure: backend.confirmation_structure,
    payloadTopics: backend.payload_topics || [],
    payloadMessageStructure: backend.payload_message_structure,
    payloadConfirmationStructure: backend.payload_confirmation_structure,
    status: capitalizeStatus(backend.status),
    linkedItems: backend.linked_item_types || 0,
    version: `v${backend.version}`,
    description: backend.description || '',
    createdAt: formatDate(backend.created_at),
    updatedAt: backend.updated_at ? formatDate(backend.updated_at) : undefined,
  }
}

/**
 * Transform frontend data to backend format for CREATE
 */
function transformToBackendCreate(frontend: Partial<CommPolicy>) {
  return {
    name: frontend.name,
    description: frontend.description,
    icon: frontend.icon,
    image_url: frontend.imageUrl,
    group_name: frontend.groupName,
    protocol: frontend.protocol,
    auth_mode: deriveAuthMode(frontend.protocol), // Auto-derive based on protocol
    firmware_controlled: frontend.firmwareControlled || false,
    centric_type: frontend.centricType || 'TOPIC',
    // TOPIC-centric fields
    topic: frontend.centricType === 'TOPIC' ? frontend.topic : undefined,
    message_structure: frontend.centricType === 'TOPIC' ? frontend.messageStructure : undefined,
    need_confirmation: frontend.needConfirmation || false,
    confirmation_structure: frontend.needConfirmation ? frontend.confirmationStructure : undefined,
    // PAYLOAD-centric fields
    payload_topics: frontend.centricType === 'PAYLOAD' ? frontend.payloadTopics?.filter(t => t.trim()) : undefined,
    payload_message_structure: frontend.centricType === 'PAYLOAD' ? frontend.payloadMessageStructure : undefined,
    payload_confirmation_structure: frontend.centricType === 'PAYLOAD' ? frontend.payloadConfirmationStructure : undefined,
    status: frontend.status || 'Draft',
  }
}

/**
 * Transform frontend data to backend format for UPDATE
 */
function transformToBackendUpdate(frontend: Partial<CommPolicy>) {
  return {
    name: frontend.name,
    description: frontend.description,
    icon: frontend.icon,
    image_url: frontend.imageUrl,
    message_structure: frontend.messageStructure,
    confirmation_structure: frontend.confirmationStructure,
    payload_message_structure: frontend.payloadMessageStructure,
    payload_confirmation_structure: frontend.payloadConfirmationStructure,
    connection_constraints: undefined, // Can be added if needed
    status: frontend.status,
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Derive messageFormat (JSON or ARRAY) from backend data
 * Since backend doesn't store this, we need to infer it
 */
function deriveMessageFormat(backend: BackendCommPolicy): "JSON" | "ARRAY" {
  // Check message_structure content
  if (backend.message_structure) {
    const structure = backend.message_structure.trim().toLowerCase()
    // If it looks like an array or explicitly mentions array
    if (structure.startsWith('[') || structure.includes('"format": "array"')) {
      return 'ARRAY'
    }
  }
  
  // Check payload_message_structure
  if (backend.payload_message_structure) {
    const structure = backend.payload_message_structure.trim().toLowerCase()
    if (structure.startsWith('[') || structure.includes('"format": "array"')) {
      return 'ARRAY'
    }
  }
  
  // Default to JSON (most common)
  return 'JSON'
}

/**
 * Derive auth_mode from protocol
 * Frontend doesn't collect auth_mode, so we auto-assign based on protocol
 */
function deriveAuthMode(protocol?: string): string {
  switch (protocol) {
    case 'MQTT':
      return 'Certificates'
    case 'HTTP':
      return 'Token'
    case 'WEBSOCKET':
      return 'Token'
    case 'TCP':
      return 'None'
    default:
      return 'None'
  }
}

/**
 * Capitalize status for frontend display
 */
function capitalizeStatus(status: string): "Active" | "Draft" | "Deprecated" {
  const capitalized = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
  return capitalized as "Active" | "Draft" | "Deprecated"
}

/**
 * Format ISO date to simple date string
 */
function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  return date.toISOString().slice(0, 10) // YYYY-MM-DD
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

export const commPolicyAPI = {
  /**
   * Get all communication policies with pagination and filters
   */
  async getAllPolicies(params?: {
    page?: number
    limit?: number
    status?: string
    protocol?: string
    centric_type?: string
    search?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }): Promise<{ policies: CommPolicy[]; pagination: any }> {
    const queryParams = new URLSearchParams()
    
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.status && params.status !== 'all') queryParams.append('status', params.status)
    if (params?.protocol && params.protocol !== 'all') queryParams.append('protocol', params.protocol)
    if (params?.centric_type) queryParams.append('centric_type', params.centric_type)
    if (params?.search) queryParams.append('search', params.search)
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder)

    const response = await api.get<PaginatedResponse<BackendCommPolicy>>(
      `/api/comm-policies?${queryParams.toString()}`
    )

    return {
      policies: response.data.policies.map(transformToFrontend),
      pagination: response.data.pagination,
    }
  },

  /**
   * Get a single communication policy by ID
   */
  async getPolicy(id: string): Promise<CommPolicy> {
    const response = await api.get<ApiResponse<{ policy: BackendCommPolicy }>>(
      `/api/comm-policies/${id}`
    )
    return transformToFrontend(response.data.policy)
  },

  /**
   * Create a new communication policy
   */
  async createPolicy(policyData: Partial<CommPolicy>): Promise<CommPolicy> {
    const backendData = transformToBackendCreate(policyData)
    
    const response = await api.post<ApiResponse<{ policy: BackendCommPolicy }>>(
      '/api/comm-policies',
      backendData
    )
    
    return transformToFrontend(response.data.policy)
  },

  /**
   * Update an existing communication policy
   */
  async updatePolicy(id: string, policyData: Partial<CommPolicy>): Promise<CommPolicy> {
    const backendData = transformToBackendUpdate(policyData)
    
    const response = await api.put<ApiResponse<{ policy: BackendCommPolicy }>>(
      `/api/comm-policies/${id}`,
      backendData
    )
    
    return transformToFrontend(response.data.policy)
  },

  /**
   * Delete a communication policy
   */
  async deletePolicy(id: string, permanent: boolean = false): Promise<void> {
    const queryParams = permanent ? '?permanent=true' : ''
    await api.delete(`/api/comm-policies/${id}${queryParams}`)
  },

  /**
   * Activate a policy (Draft → Active)
   */
  async activatePolicy(id: string): Promise<CommPolicy> {
    const response = await api.post<ApiResponse<{ policy: BackendCommPolicy }>>(
      `/api/comm-policies/${id}/activate`
    )
    return transformToFrontend(response.data.policy)
  },

  /**
   * Deactivate a policy (Active → Draft)
   */
  async deactivatePolicy(id: string): Promise<CommPolicy> {
    const response = await api.post<ApiResponse<{ policy: BackendCommPolicy }>>(
      `/api/comm-policies/${id}/deactivate`
    )
    return transformToFrontend(response.data.policy)
  },

  /**
   * Deprecate a policy (Active/Draft → Deprecated)
   */
  async deprecatePolicy(id: string): Promise<CommPolicy> {
    const response = await api.post<ApiResponse<{ policy: BackendCommPolicy }>>(
      `/api/comm-policies/${id}/deprecate`
    )
    return transformToFrontend(response.data.policy)
  },

  /**
   * Bulk deprecate multiple policies
   */
  async bulkDeprecate(ids: string[]): Promise<void> {
    await api.post('/api/comm-policies/bulk-deprecate', { ids })
  },

  /**
   * Get statistics about communication policies
   */
  async getStats(): Promise<StatsResponse['data']> {
    const response = await api.get<StatsResponse>('/api/comm-policies/stats/all')
    return response.data
  },

  /**
   * Link policy to an item type
   */
  async linkToItemType(
    policyId: string,
    itemTypeId: string,
    isDefault: boolean = false,
    overrideConstraints?: any
  ): Promise<void> {
    await api.post(`/api/comm-policies/${policyId}/link-item-type`, {
      item_type_id: itemTypeId,
      is_default: isDefault,
      override_constraints: overrideConstraints,
    })
  },

  /**
   * Unlink policy from an item type
   */
  async unlinkFromItemType(policyId: string, itemTypeId: string): Promise<void> {
    await api.post(`/api/comm-policies/${policyId}/unlink-item-type`, {
      item_type_id: itemTypeId,
    })
  },

  /**
   * Get linked item types for a policy
   */
  async getLinkedItemTypes(policyId: string): Promise<any[]> {
    const response = await api.get<ApiResponse<{ itemTypes: any[] }>>(
      `/api/comm-policies/${policyId}/item-types`
    )
    return response.data.itemTypes
  },

  /**
   * Check dependencies before deletion
   */
  async checkDependencies(policyId: string): Promise<{
    canDelete: boolean
    linkedItemTypes: number
    reason?: string
  }> {
    const response = await api.get<ApiResponse<{
      canDelete: boolean
      linkedItemTypes: number
      reason?: string
    }>>(`/api/comm-policies/${policyId}/dependencies`)
    return response.data
  },
}