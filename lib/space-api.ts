// lib/space-api.ts
import { api } from './api';
import { APIResponse, Space } from './types';

// ============================================
// HELPER FUNCTIONS
// ============================================

export function handleSpaceAPIError(error: any): string {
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

export interface SpaceQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  project_id?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateSpaceData {
  name: string;
  project_id: string;
  description?: string;
  floor_level?: string;
  area_sqm?: number;
  status?: 'active' | 'inactive' | 'maintenance' | 'under_construction';
  tags?: string[];
}

export interface UpdateSpaceData {
  name?: string;
  project_id?: string;
  description?: string;
  floor_level?: string;
  area_sqm?: number;
  status?: 'active' | 'inactive' | 'maintenance' | 'under_construction';
  tags?: string[];
}

export const spaceAPI = {
  /**
   * Get all spaces with optional filters
   */
  async getAll(params?: SpaceQuery): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.status && params.status !== 'all') queryParams.append('status', params.status);
      if (params?.project_id) queryParams.append('project_id', params.project_id);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const endpoint = `/api/spaces${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get spaces error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Get a single space by ID
   */
  async getById(id: string): Promise<APIResponse> {
    try {
      return await api.get(`/api/spaces/${id}`);
    } catch (error: any) {
      console.error('Get space by ID error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Create a new space
   */
  async create(data: CreateSpaceData): Promise<APIResponse> {
    try {
      console.log('[Space API] Creating space:', data);
      return await api.post('/api/spaces', data);
    } catch (error: any) {
      console.error('Create space error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Update an existing space
   */
  async update(id: string, data: UpdateSpaceData): Promise<APIResponse> {
    try {
      console.log('[Space API] Updating space:', id, data);
      return await api.put(`/api/spaces/${id}`, data);
    } catch (error: any) {
      console.error('Update space error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Delete a space
   */
  async delete(id: string): Promise<APIResponse> {
    try {
      return await api.delete(`/api/spaces/${id}`);
    } catch (error: any) {
      console.error('Delete space error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Get space statistics
   */
  async getStats(): Promise<APIResponse> {
    try {
      return await api.get('/api/spaces/stats');
    } catch (error: any) {
      console.error('Get space stats error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },

  /**
   * Get rooms for a specific space
   */
  async getRooms(spaceId: string, params?: any): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const endpoint = `/api/spaces/${spaceId}/rooms${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get space rooms error:', error);
      return {
        success: false,
        error: handleSpaceAPIError(error)
      };
    }
  },
};

// Export as default
export default spaceAPI;