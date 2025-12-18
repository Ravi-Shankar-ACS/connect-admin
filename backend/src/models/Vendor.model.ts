export type VendorStatus = 'active' | 'inactive' | 'pending';
export type AuthType = 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none';
export type IndustryType = 
  | 'manufacturing' 
  | 'energy' 
  | 'healthcare' 
  | 'transportation'
  | 'agriculture' 
  | 'smart_city' 
  | 'retail' 
  | 'environmental'
  | 'logistics' 
  | 'security' 
  | 'water_management' 
  | 'other';

export interface Vendor {
  id: string;
  name: string;
  code: string;
  description: string;
  industry: IndustryType;
  status: VendorStatus;
  image_url?: string;
  image_hash?: string;
  image_size_bytes?: number;
  image_mime_type?: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
}

export interface VendorAuthConfig {
  id: string;
  vendor_id: string;
  auth_type: AuthType;
  is_enabled: boolean;
  
  // OAuth2
  oauth2_client_id?: string;
  oauth2_client_secret_encrypted?: string;
  oauth2_auth_url?: string;
  oauth2_token_url?: string;
  oauth2_redirect_url?: string;
  oauth2_scope?: string;
  
  // API Key
  api_key_name?: string;
  api_key_value_encrypted?: string;
  api_key_header_name?: string;
  
  // Basic Auth
  basic_auth_username?: string;
  basic_auth_password_encrypted?: string;
  
  // JWT
  jwt_secret_encrypted?: string;
  jwt_issuer?: string;
  jwt_audience?: string;
  
  // Metadata
  last_validated_at?: Date;
  validation_status?: 'valid' | 'invalid' | 'pending' | 'expired';
  validation_error?: string;
  created_at: Date;
  updated_at: Date;
  created_by_user_id?: string;
  updated_by_user_id?: string;
}

export interface VendorSyncHistory {
  id: string;
  vendor_id: string;
  sync_type: 'full' | 'incremental' | 'manual' | 'scheduled';
  sync_status: 'success' | 'failed' | 'in_progress' | 'partial';
  devices_synced: number;
  parameters_synced: number;
  data_points_synced: number;
  started_at: Date;
  completed_at?: Date;
  duration_ms?: number;
  error_code?: string;
  error_message?: string;
  error_details?: any;
  sync_trigger?: string;
  sync_config_version?: number;
}

export interface VendorParameter {
  vendor_id: string;
  parameter_id: string;
  is_required: boolean;
  default_value?: any;
  validation_rules?: any;
  display_order: number;
  linked_at: Date;
  linked_by_user_id?: string;
}

// Helper functions
export const isValidIndustry = (industry: string): industry is IndustryType => {
  const validIndustries: IndustryType[] = [
    'manufacturing', 'energy', 'healthcare', 'transportation',
    'agriculture', 'smart_city', 'retail', 'environmental',
    'logistics', 'security', 'water_management', 'other'
  ];
  return validIndustries.includes(industry as IndustryType);
};

export const isValidStatus = (status: string): status is VendorStatus => {
  return ['active', 'inactive', 'pending'].includes(status);
};

export const isValidAuthType = (authType: string): authType is AuthType => {
  return ['oauth2', 'api_key', 'basic', 'jwt', 'none'].includes(authType);
};

export const generateVendorCode = (name: string): string => {
  const cleanName = name
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .substring(0, 4);
  
  const timestamp = Date.now().toString().slice(-4);
  return `${cleanName}${timestamp}`;
};