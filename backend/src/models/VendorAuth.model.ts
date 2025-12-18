export type AuthValidationStatus = 'valid' | 'invalid' | 'pending' | 'expired';

export interface VendorAuthConfig {
  id: string;
  vendor_id: string;
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none';
  is_enabled: boolean;
  
  // OAuth2 Fields
  oauth2_client_id?: string;
  oauth2_client_secret_encrypted?: string;
  oauth2_auth_url?: string;
  oauth2_token_url?: string;
  oauth2_redirect_url?: string;
  oauth2_scope?: string;
  
  // API Key Fields
  api_key_name?: string;
  api_key_value_encrypted?: string;
  api_key_header_name?: string;
  
  // Basic Auth Fields
  basic_auth_username?: string;
  basic_auth_password_encrypted?: string;
  
  // JWT Fields
  jwt_secret_encrypted?: string;
  jwt_issuer?: string;
  jwt_audience?: string;
  
  // Metadata
  last_validated_at?: Date;
  validation_status?: AuthValidationStatus;
  validation_error?: string;
  created_at: Date;
  updated_at: Date;
  created_by_user_id?: string;
  updated_by_user_id?: string;
}

// Helper functions
export const validateAuthConfig = (config: Partial<VendorAuthConfig>): string[] => {
  const errors: string[] = [];
  
  switch (config.auth_type) {
    case 'oauth2':
      if (!config.oauth2_client_id) errors.push('OAuth2 Client ID is required');
      if (!config.oauth2_client_secret_encrypted) errors.push('OAuth2 Client Secret is required');
      if (!config.oauth2_auth_url) errors.push('OAuth2 Auth URL is required');
      if (!config.oauth2_token_url) errors.push('OAuth2 Token URL is required');
      break;
      
    case 'api_key':
      if (!config.api_key_name) errors.push('API Key Name is required');
      if (!config.api_key_value_encrypted) errors.push('API Key Value is required');
      break;
      
    case 'basic':
      if (!config.basic_auth_username) errors.push('Username is required');
      if (!config.basic_auth_password_encrypted) errors.push('Password is required');
      break;
      
    case 'jwt':
      if (!config.jwt_secret_encrypted) errors.push('JWT Secret is required');
      break;
      
    case 'none':
      // No validation needed
      break;
      
    default:
      errors.push('Invalid authentication type');
  }
  
  return errors;
};

export const maskSensitiveFields = (config: VendorAuthConfig): VendorAuthConfig => {
  const masked = { ...config };
  
  if (masked.oauth2_client_secret_encrypted) {
    masked.oauth2_client_secret_encrypted = '••••••';
  }
  if (masked.api_key_value_encrypted) {
    masked.api_key_value_encrypted = '••••••';
  }
  if (masked.basic_auth_password_encrypted) {
    masked.basic_auth_password_encrypted = '••••••';
  }
  if (masked.jwt_secret_encrypted) {
    masked.jwt_secret_encrypted = '••••••';
  }
  
  return masked;
};