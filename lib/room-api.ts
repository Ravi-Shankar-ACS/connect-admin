// lib/room-api.ts
import { api } from './api';
import { APIResponse, Room } from './types';

// ============================================
// HELPER FUNCTIONS
// ============================================

export function handleRoomAPIError(error: any): string {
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

export interface RoomQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  space_id?: string;
  room_type?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateRoomData {
  name: string;
  space_id: string;
  room_type?: string;
  description?: string;
  capacity?: number;
  status?: 'active' | 'inactive' | 'maintenance' | 'reserved';
  tags?: string[];
}

export interface UpdateRoomData {
  name?: string;
  space_id?: string;
  room_type?: string;
  description?: string;
  capacity?: number;
  status?: 'active' | 'inactive' | 'maintenance' | 'reserved';
  tags?: string[];
}

export const roomAPI = {
  /**
   * Get all rooms with optional filters
   */
  async getAll(params?: RoomQuery): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.status && params.status !== 'all') queryParams.append('status', params.status);
      if (params?.space_id) queryParams.append('space_id', params.space_id);
      if (params?.room_type) queryParams.append('room_type', params.room_type);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const endpoint = `/api/rooms${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get rooms error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Get a single room by ID
   */
  async getById(id: string): Promise<APIResponse> {
    try {
      return await api.get(`/api/rooms/${id}`);
    } catch (error: any) {
      console.error('Get room by ID error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Create a new room
   */
  async create(data: CreateRoomData): Promise<APIResponse> {
    try {
      console.log('[Room API] Creating room:', data);
      return await api.post('/api/rooms', data);
    } catch (error: any) {
      console.error('Create room error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Update an existing room
   */
  async update(id: string, data: UpdateRoomData): Promise<APIResponse> {
    try {
      console.log('[Room API] Updating room:', id, data);
      return await api.put(`/api/rooms/${id}`, data);
    } catch (error: any) {
      console.error('Update room error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Delete a room
   */
  async delete(id: string): Promise<APIResponse> {
    try {
      return await api.delete(`/api/rooms/${id}`);
    } catch (error: any) {
      console.error('Delete room error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Get room statistics
   */
  async getStats(): Promise<APIResponse> {
    try {
      return await api.get('/api/rooms/stats');
    } catch (error: any) {
      console.error('Get room stats error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },

  /**
   * Get devices for a specific room
   */
  async getDevices(roomId: string, params?: any): Promise<APIResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());

      const endpoint = `/api/rooms/${roomId}/devices${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await api.get(endpoint);
    } catch (error: any) {
      console.error('Get room devices error:', error);
      return {
        success: false,
        error: handleRoomAPIError(error)
      };
    }
  },
};

// Export as default
export default roomAPI;


