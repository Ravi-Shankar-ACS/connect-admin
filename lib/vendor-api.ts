import { api } from './api';
import type {
  Vendor,
  VendorCreateRequest,
  VendorUpdateRequest,
  VendorAuthConfig,
  VendorDependencies,
  VendorStats,
  PaginatedVendorResponse,
  APIResponse,
  UIVendor
} from './types';

// Vendor API functions
export const vendorAPI = {
  // Get all vendors with pagination and filters
  async getVendors(params?: {
    page?: number;
    limit?: number;
    status?: string;
    industry?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<APIResponse<PaginatedVendorResponse>> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, String(value));
        }
      });
    }
    
    const endpoint = `/api/vendors${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return api.get(endpoint);
  },

  // Get vendor by ID
  async getVendorById(id: string): Promise<APIResponse<{ vendor: Vendor }>> {
    return api.get(`/api/vendors/${id}`);
  },

  // Create vendor
  async createVendor(data: VendorCreateRequest): Promise<APIResponse<{ vendor: Vendor }>> {
    return api.post('/api/vendors', data);
  },

  // Update vendor
  async updateVendor(id: string, data: VendorUpdateRequest): Promise<APIResponse<{ vendor: Vendor }>> {
    return api.put(`/api/vendors/${id}`, data);
  },

  // Delete vendor
  async deleteVendor(id: string, permanent: boolean = false): Promise<APIResponse> {
    return api.delete(`/api/vendors/${id}?permanent=${permanent}`);
  },

  // Deactivate vendor
  async deactivateVendor(id: string): Promise<APIResponse> {
    return api.post(`/api/vendors/${id}/deactivate`);
  },

  // Activate vendor
  async activateVendor(id: string): Promise<APIResponse> {
    return api.post(`/api/vendors/${id}/activate`);
  },

  // Get vendor statistics
  async getVendorStats(): Promise<APIResponse<VendorStats>> {
    return api.get('/api/vendors/stats/all');
  },

  // Get vendor dependencies
  async getVendorDependencies(id: string): Promise<APIResponse<{ dependencies: VendorDependencies }>> {
    return api.get(`/api/vendors/${id}/dependencies`);
  },

  // Get vendor auth config
  async getVendorAuthConfig(id: string): Promise<APIResponse<{ authConfig: VendorAuthConfig }>> {
    return api.get(`/api/vendors/${id}/auth-config`);
  },

  // Save vendor auth config
  async saveVendorAuthConfig(
    id: string,
    data: VendorAuthConfig
  ): Promise<APIResponse<{ authConfig: VendorAuthConfig }>> {
    return api.post(`/api/vendors/${id}/auth-config`, data);
  },
};

// Utility function to transform backend vendor to frontend UI vendor
export const transformVendorForUI = (vendor: Vendor): UIVendor => ({
  id: vendor.id,
  name: vendor.name,
  code: vendor.code,
  status: vendor.status,
  authType: vendor.auth_type || 'Not Configured',
  clientId: vendor.client_id,
  parameters: vendor.parameter_count || 0,  // Changed to match modal usage
  devices: vendor.device_count || 0,        // Changed to match modal usage
  createdAt: new Date(vendor.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }),
  lastSync: vendor.last_sync || 'Never',
  industry: vendor.industry,
  description: vendor.description,
  updatedAt: vendor.updated_at ? new Date(vendor.updated_at).toLocaleDateString() : undefined,
});

// Error handling utility
// In /lib/vendor-api.ts, update the handleAPIError function:
export const handleAPIError = (error: any): string => {
  console.error('API Error:', error); // Add logging
  
  // Check for HTTP error response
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
  
  // Check for API error response structure
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  
  // Check for network errors
  if (error?.message?.includes('Network Error') || error?.message?.includes('Failed to fetch')) {
    return "Network error. Please check your connection and try again.";
  }
  
  // Generic error
  return "An unexpected error occurred. Please try again.";
};