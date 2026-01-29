// lib/project-api.ts
import { api } from './api';
import { APIResponse, Project } from './types';

// ============================================
// HELPER FUNCTIONS
// ============================================

export function handleProjectAPIError(error: any): string {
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

export interface ProjectQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateProjectData {
  name: string;
  description?: string;
  location?: string;
  status?: 'planning' | 'active' | 'on_hold' | 'completed' | 'inactive';
  tags?: string[];
  image_url?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  location?: string;
  status?: 'planning' | 'active' | 'on_hold' | 'completed' | 'inactive';
  tags?: string[];
  image_url?: string;
}

export const projectAPI = {
  /**
   * Get all projects with optional filters
   */
  async getAll(params?: ProjectQuery): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.status && params.status !== 'all') queryParams.append('status', params.status);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const endpoint = `/api/projects${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get projects error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Get a single project by ID
   */
  async getById(id: string): Promise<APIResponse> {
    try {
      return await api.get(`/api/projects/${id}`);
    } catch (error: any) {
      console.error('Get project by ID error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Create a new project
   */
  async create(data: CreateProjectData): Promise<APIResponse> {
    try {
      console.log('[Project API] Creating project:', data);
      return await api.post('/api/projects', data);
    } catch (error: any) {
      console.error('Create project error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Update an existing project
   */
  async update(id: string, data: UpdateProjectData): Promise<APIResponse> {
    try {
      console.log('[Project API] Updating project:', id, data);
      return await api.put(`/api/projects/${id}`, data);
    } catch (error: any) {
      console.error('Update project error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Delete a project
   */
  async delete(id: string): Promise<APIResponse> {
    try {
      return await api.delete(`/api/projects/${id}`);
    } catch (error: any) {
      console.error('Delete project error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Get project statistics
   */
  async getStats(): Promise<APIResponse> {
    try {
      return await api.get('/api/projects/stats');
    } catch (error: any) {
      console.error('Get project stats error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },

  /**
   * Get spaces for a specific project
   */
  async getSpaces(projectId: string, params?: any): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const endpoint = `/api/projects/${projectId}/spaces${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get project spaces error:', error);
      return {
        success: false,
        error: handleProjectAPIError(error)
      };
    }
  },
};

// Export as default
export default projectAPI;