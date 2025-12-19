// /lib/parameter-api.ts
// Parameter API client - FIXED to handle backend response format
import { api } from './api';
import {
  transformParameterToUI,
  transformUIToParameter,
  formatDateForUI,
  isValidVariableType,
  isValidParameterStatus,
  validateParameterKey,
  validateParameterName,
  ParameterErrorMessages
} from './types';
import type {
  Parameter,
  UIParameter,
  CreateParameterRequest,
  UpdateParameterRequest,
  CloneParameterRequest,
  LinkVendorRequest,
  ParameterQuery,
  ParameterStats,
  ParameterDependencies,
  PaginatedParametersResponse,
  APIResponse
} from './types';

// ============================================
// PARAMETER API FUNCTIONS
// ============================================

export const parameterAPI = {
  // ========== GET ALL PARAMETERS ==========
  async getParameters(params?: ParameterQuery): Promise<APIResponse<PaginatedParametersResponse>> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            // Handle arrays and special cases
            if (Array.isArray(value)) {
              value.forEach(v => queryParams.append(`${key}[]`, v));
            } else {
              queryParams.append(key, String(value));
            }
          }
        });
      }
      
      const endpoint = `/api/parameters${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<APIResponse<PaginatedParametersResponse>>(endpoint);
      return response;
    } catch (error: any) {
      console.error('Get parameters error:', error);
      return {
        success: false,
        error: 'NETWORK_ERROR',
        message: ParameterErrorMessages.NETWORK_ERROR
      };
    }
  },

  // ========== GET PARAMETER BY ID ==========
  async getParameterById(id: string): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      console.log(`[API] Fetching parameter with ID: ${id}`);
      
      const response = await api.get<any>(`/api/parameters/${id}`);
      
      console.log('[API] Raw API Response:', response);
      
      // Handle different response formats
      if (response.success) {
        // Format 1: { success: true, data: { parameter: {...} } }
        if (response.data?.parameter) {
          return {
            success: true,
            data: { parameter: response.data.parameter }
          };
        }
        
        // Format 2: { success: true, data: {...} } (parameter directly)
        if (response.data) {
          // Check if data is an array or object
          if (Array.isArray(response.data)) {
            // If it's an array, take the first item
            if (response.data.length > 0) {
              return {
                success: true,
                data: { parameter: response.data[0] }
              };
            } else {
              return {
                success: false,
                error: 'NOT_FOUND',
                message: 'Parameter not found'
              };
            }
          } else {
            // If it's an object, use it as the parameter
            return {
              success: true,
              data: { parameter: response.data }
            };
          }
        }
        
        // Format 3: { success: true, parameter: {...} }
        if (response.parameter) {
          return {
            success: true,
            data: { parameter: response.parameter }
          };
        }
      }
      
      // If we get here, the response structure is unexpected
      console.error('[API] Unexpected response structure:', response);
      return {
        success: false,
        error: 'INVALID_RESPONSE',
        message: 'Invalid response format from server'
      };
      
    } catch (error: any) {
      console.error('Get parameter by ID error:', error);
      
      // Check if it's a 404 error
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }
      
      // For other errors, check if the API returned a proper error response
      if (error?.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== CREATE PARAMETER - COMPLETELY FIXED ==========
  async createParameter(data: CreateParameterRequest): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      // Validate required fields
      if (!data.name || !data.variable_type) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name and variable_type are required'
        };
      }

      // Validate name
      if (!validateParameterName(data.name)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_NAME
        };
      }

      // Validate variable type
      if (!isValidVariableType(data.variable_type)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_TYPE
        };
      }

      // Validate key if provided
      if (data.key && !validateParameterKey(data.key)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_KEY
        };
      }

      // Validate status if provided
      if (data.status && !isValidParameterStatus(data.status)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_STATUS
        };
      }

      // CRITICAL FIX: Extract vendor_id for separate linking
      const { vendor_id, ...parameterData } = data;

      console.log('[API] Creating parameter:', parameterData);
      console.log('[API] Vendor ID for linking:', vendor_id);

      // Step 1: Create parameter
      const response = await api.post<any>('/api/parameters', parameterData);
      
      console.log('[API] Create parameter raw response:', response);

      // CRITICAL FIX: Check if response indicates success properly
      if (!response.success) {
        console.error('[API] Parameter creation failed:', response);
        return {
          success: false,
          error: response.error || 'SERVER_ERROR',
          message: response.message || 'Failed to create parameter'
        };
      }

      // CRITICAL FIX: Backend returns data: parameter (not data: { parameter })
      // Handle both formats
      let createdParameter: Parameter;
      
      if (response.data?.parameter) {
        // Format: { success: true, data: { parameter: {...} } }
        createdParameter = response.data.parameter;
      } else if (response.data) {
        // Format: { success: true, data: {...} } - parameter directly
        createdParameter = response.data;
      } else {
        console.error('[API] No parameter data in response:', response);
        return {
          success: false,
          error: 'INVALID_RESPONSE',
          message: 'Parameter was not returned from server'
        };
      }

      console.log('[API] Parameter created with ID:', createdParameter.id);

      // Step 2: Link to vendor if specified - PROPERLY AWAITED
      if (vendor_id) {
        console.log('[API] Starting vendor linking process...');
        
        try {
          const linkResponse = await parameterAPI.linkToVendor(
            createdParameter.id, 
            vendor_id,
            {
              is_required: true,
              display_order: 0
            }
          );
          
          if (linkResponse.success) {
            console.log('[API] Successfully linked to vendor');
            
            // CRITICAL FIX: Fetch the updated parameter with vendor_count
            // Wait a bit for the database to update
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const updatedParamResponse = await this.getParameterById(createdParameter.id);
            
            if (updatedParamResponse.success && updatedParamResponse.data?.parameter) {
              console.log('[API] Fetched updated parameter with vendor_count:', 
                updatedParamResponse.data.parameter.vendor_count);
              
              return {
                success: true,
                data: { parameter: updatedParamResponse.data.parameter },
                message: 'Parameter created and linked to vendor successfully'
              };
            } else {
              console.warn('[API] Could not fetch updated parameter, returning original');
              // Return original parameter even if we can't fetch updated one
              return {
                success: true,
                data: { parameter: createdParameter },
                message: 'Parameter created and linked to vendor'
              };
            }
          } else {
            console.warn('[API] Vendor linking failed:', linkResponse.message);
            // Return parameter even if linking failed
            return {
              success: true,
              data: { parameter: createdParameter },
              message: 'Parameter created but vendor linking failed'
            };
          }
        } catch (linkError: any) {
          console.error('[API] Vendor linking exception:', linkError);
          // Return parameter even if linking failed
          return {
            success: true,
            data: { parameter: createdParameter },
            message: 'Parameter created but vendor linking encountered an error'
          };
        }
      }

      // No vendor linking requested, return the created parameter
      console.log('[API] No vendor linking requested, returning parameter');
      return {
        success: true,
        data: { parameter: createdParameter },
        message: 'Parameter created successfully'
      };
      
    } catch (error: any) {
      console.error('[API] Create parameter error:', error);
      
      // Handle specific error cases
      if (error?.response?.status === 409) {
        return {
          success: false,
          error: 'CONFLICT',
          message: ParameterErrorMessages.KEY_EXISTS
        };
      }

      if (error?.response?.status === 400) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: error.response?.data?.message || 'Invalid data provided'
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== UPDATE PARAMETER ==========
  async updateParameter(id: string, data: UpdateParameterRequest): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      // Validate name if provided
      if (data.name !== undefined && !validateParameterName(data.name)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_NAME
        };
      }

      // Validate status if provided
      if (data.status !== undefined && !isValidParameterStatus(data.status)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_STATUS
        };
      }

      const response = await api.put<APIResponse<{ parameter: Parameter }>>(`/api/parameters/${id}`, data);
      return response;
    } catch (error: any) {
      console.error('Update parameter error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      if (error?.response?.status === 400) {
        return {
          success: false,
          error: 'BUSINESS_ERROR',
          message: error.response?.data?.message || ParameterErrorMessages.TYPE_IMMUTABLE
        };
      }

      if (error?.response?.status === 409) {
        return {
          success: false,
          error: 'CONFLICT',
          message: ParameterErrorMessages.NAME_EXISTS
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== DELETE PARAMETER ==========
  async deleteParameter(id: string, permanent: boolean = false): Promise<APIResponse> {
    try {
      const response = await api.delete<APIResponse>(`/api/parameters/${id}?permanent=${permanent}`);
      return response;
    } catch (error: any) {
      console.error('Delete parameter error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      if (error?.response?.status === 400) {
        return {
          success: false,
          error: 'DEPENDENCY_ERROR',
          message: ParameterErrorMessages.HAS_DEPENDENCIES
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== DEACTIVATE PARAMETER ==========
  async deactivateParameter(id: string): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      const response = await api.post<APIResponse<{ parameter: Parameter }>>(`/api/parameters/${id}/deactivate`);
      return response;
    } catch (error: any) {
      console.error('Deactivate parameter error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== ACTIVATE PARAMETER ==========
  async activateParameter(id: string): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      const response = await api.post<APIResponse<{ parameter: Parameter }>>(`/api/parameters/${id}/activate`);
      return response;
    } catch (error: any) {
      console.error('Activate parameter error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== CLONE PARAMETER ==========
  async cloneParameter(id: string, data: CloneParameterRequest): Promise<APIResponse<{ parameter: Parameter }>> {
    try {
      // Validate key
      if (!validateParameterKey(data.key)) {
        return {
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterErrorMessages.INVALID_KEY
        };
      }

      const response = await api.post<APIResponse<{ parameter: Parameter }>>(`/api/parameters/${id}/clone`, data);
      return response;
    } catch (error: any) {
      console.error('Clone parameter error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      if (error?.response?.status === 409) {
        return {
          success: false,
          error: 'CONFLICT',
          message: ParameterErrorMessages.KEY_EXISTS
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== GET PARAMETER STATISTICS ==========
  async getParameterStats(): Promise<APIResponse<ParameterStats>> {
    try {
      const response = await api.get<APIResponse<ParameterStats>>('/api/parameters/stats/all');
      return response;
    } catch (error: any) {
      console.error('Get parameter stats error:', error);
      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== CHECK DEPENDENCIES ==========
  async checkDependencies(id: string): Promise<APIResponse<ParameterDependencies>> {
    try {
      const response = await api.get<APIResponse<ParameterDependencies>>(`/api/parameters/${id}/dependencies`);
      return response;
    } catch (error: any) {
      console.error('Check dependencies error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== GET LINKED VENDORS ==========
  async getLinkedVendors(id: string): Promise<APIResponse<{ vendors: any[] }>> {
    try {
      const response = await api.get<APIResponse<{ vendors: any[] }>>(`/api/parameters/${id}/vendors`);
      return response;
    } catch (error: any) {
      console.error('Get linked vendors error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: ParameterErrorMessages.NOT_FOUND
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== LINK PARAMETER TO VENDOR ==========
  async linkToVendor(parameterId: string, vendorId: string, linkData?: Partial<LinkVendorRequest>): Promise<APIResponse> {
    try {
      console.log('[API] Linking parameter', parameterId, 'to vendor', vendorId);
      
      const data: LinkVendorRequest = {
        vendor_id: vendorId,
        is_required: linkData?.is_required ?? true,
        display_order: linkData?.display_order ?? 0,
        ...linkData
      };

      const response = await api.post<APIResponse>(`/api/parameters/${parameterId}/link-vendor`, data);
      
      console.log('[API] Link response:', response);
      
      return response;
    } catch (error: any) {
      console.error('[API] Link to vendor error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: 'Parameter or vendor not found'
        };
      }

      if (error?.response?.status === 409) {
        return {
          success: false,
          error: 'CONFLICT',
          message: 'Parameter is already linked to this vendor'
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== UNLINK PARAMETER FROM VENDOR ==========
  async unlinkFromVendor(parameterId: string, vendorId: string): Promise<APIResponse> {
    try {
      const response = await api.post<APIResponse>(`/api/parameters/${parameterId}/unlink-vendor`, { vendor_id: vendorId });
      return response;
    } catch (error: any) {
      console.error('Unlink from vendor error:', error);
      
      if (error?.response?.status === 404) {
        return {
          success: false,
          error: 'NOT_FOUND',
          message: 'Parameter is not linked to this vendor'
        };
      }

      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== VALIDATE PARAMETER KEY ==========
  async validateParameterKey(key: string, excludeId?: string): Promise<APIResponse<{ available: boolean; exists: boolean }>> {
    try {
      const endpoint = excludeId 
        ? `/api/parameters/key/${key}/validate?excludeId=${excludeId}`
        : `/api/parameters/key/${key}/validate`;
      
      const response = await api.get<APIResponse<{ available: boolean; exists: boolean }>>(endpoint);
      return response;
    } catch (error: any) {
      console.error('Validate key error:', error);
      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },

  // ========== BULK DELETE PARAMETERS ==========
  async bulkDeleteParameters(ids: string[], permanent: boolean = false): Promise<APIResponse<{ results: Array<{ id: string; success: boolean; message?: string }> }>> {
    try {
      const results = [];
      
      for (const id of ids) {
        try {
          const result = await this.deleteParameter(id, permanent);
          results.push({
            id,
            success: result.success,
            message: result.message
          });
        } catch (error) {
          results.push({
            id,
            success: false,
            message: `Failed to delete parameter ${id}`
          });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;

      return {
        success: true,
        data: { results },
        message: `Successfully processed ${ids.length} parameters: ${successCount} succeeded, ${failCount} failed`
      };
    } catch (error: any) {
      console.error('Bulk delete error:', error);
      return {
        success: false,
        error: 'SERVER_ERROR',
        message: ParameterErrorMessages.SERVER_ERROR
      };
    }
  },
};

// ============================================
// UTILITY FUNCTIONS FOR UI COMPONENTS
// ============================================

/**
 * Transform API parameters to UI parameters for table display
 */
export const transformParametersForUI = (apiResponse: APIResponse<PaginatedParametersResponse>): { parameters: UIParameter[]; pagination: any } => {
  if (!apiResponse.success || !apiResponse.data) {
    return { parameters: [], pagination: null };
  }

  const parameters = apiResponse.data.parameters.map(param => ({
    id: param.id,
    name: param.name,
    key: param.key,
    dataType: param.variable_type,
    isConstant: param.is_constant,
    unit: param.unit || undefined,
    validationRules: param.validation_rules || undefined,
    vendorCount: param.vendor_count || 0,
    defaultValue: param.default_value,
    createdAt: formatDateForUI(param.created_at),
    status: param.status,
    // Add other required UIParameter fields with defaults
    updatedAt: param.updated_at ? formatDateForUI(param.updated_at) : undefined,
    description: param.description,
    constantValue: param.constant_value,
    rangeMin: param.range_min,
    rangeMax: param.range_max,
    enumElementType: param.enum_element_type,
    enumValues: param.enum_values,
    pinCount: param.pin_count,
    pinType: param.pin_type
  } as UIParameter));

  return {
    parameters,
    pagination: apiResponse.data.pagination
  };
};

/**
 * Format parameter for CSV export
 */
export const formatParameterForExport = (parameter: UIParameter): Record<string, any> => {
  return {
    'Parameter Name': parameter.name,
    'Key': parameter.key,
    'Data Type': parameter.dataType,
    'Unit': parameter.unit || '—',
    'Validation Rules': parameter.validationRules || '—',
    'Default Value': parameter.defaultValue !== undefined 
      ? String(parameter.defaultValue) 
      : '—',
    'Constant': parameter.isConstant ? 'Yes' : 'No',
    'Status': parameter.status === 'active' ? 'Active' : 'Inactive',
    'Description': parameter.description || '—',
    'Vendors': parameter.vendorCount || 0,
    'Created At': parameter.createdAt,
  };
};

/**
 * Prepare parameter data for API from UI form
 */
export const prepareParameterForAPI = (formData: any): any => {
  const apiData: any = {
    name: formData.name,
    variable_type: formData.type,
    is_constant: formData.isConstant || false,
    unit: formData.unit,
    validation_rules: formData.validationRules,
    default_value: formData.defaultValue,
    description: formData.description,
    status: 'active',
  };

  // Handle type-specific fields
  if (formData.type === 'ENUM') {
    apiData.enum_element_type = formData.enumElementType;
    apiData.enum_values = formData.enumValues 
      ? formData.enumValues.split(',').map((v: string) => v.trim()).filter((v: string) => v)
      : [];
  }

  if (formData.type === 'INTEGER_RANGE' || formData.type === 'FLOAT_RANGE') {
    apiData.range_min = Number(formData.min);
    apiData.range_max = Number(formData.max);
  }

  if (formData.isConstant && !['ENUM', 'INTEGER_RANGE', 'FLOAT_RANGE'].includes(formData.type)) {
    apiData.constant_value = formData.value;
  }

  // Advanced fields
  if (formData.pinCount) {
    apiData.pin_count = Number(formData.pinCount);
  }
  if (formData.pinType) {
    apiData.pin_type = formData.pinType;
  }

  // Don't include vendor links in the parameter creation payload
  // They will be handled separately after creation
  
  return apiData;
};

/**
 * Handle API error and return user-friendly message
 */
export const handleParameterAPIError = (error: any): string => {
  if (error?.error) {
    switch (error.error) {
      case 'VALIDATION_ERROR':
      case 'CONFLICT':
      case 'NOT_FOUND':
      case 'DEPENDENCY_ERROR':
      case 'BUSINESS_ERROR':
        return error.message || ParameterErrorMessages.SERVER_ERROR;
      case 'UNAUTHORIZED':
        return ParameterErrorMessages.UNAUTHORIZED;
      case 'ADMIN_ONLY':
        return ParameterErrorMessages.ADMIN_ONLY;
      default:
        return error.message || ParameterErrorMessages.SERVER_ERROR;
    }
  }

  // Default error handling
  if (error?.message?.includes('Network Error') || error?.message?.includes('Failed to fetch')) {
    return ParameterErrorMessages.NETWORK_ERROR;
  }

  return ParameterErrorMessages.SERVER_ERROR;
};

// Export default for convenience
export default parameterAPI;