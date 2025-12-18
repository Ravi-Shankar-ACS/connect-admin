// Base API Response
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination Metadata
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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

// Vendor Types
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

// Error handling
export interface APIError {
  success: boolean;
  error: string;
  message: string;
}