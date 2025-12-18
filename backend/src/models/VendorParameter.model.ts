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

export interface CreateVendorParameter {
  vendor_id: string;
  parameter_id: string;
  is_required?: boolean;
  default_value?: any;
  validation_rules?: any;
  display_order?: number;
  linked_by_user_id?: string;
}

export interface UpdateVendorParameter {
  is_required?: boolean;
  default_value?: any;
  validation_rules?: any;
  display_order?: number;
}

export interface VendorParameterStats {
  total_parameters: number;
  required_parameters: number;
  optional_parameters: number;
  vendors_with_parameters: Record<string, number>;
}

// Helper functions
export const validateDefaultValue = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  
  const type = typeof value;
  return ['string', 'number', 'boolean'].includes(type) || 
         (Array.isArray(value) && value.every(v => validateDefaultValue(v)));
};

export const sortParametersByDisplayOrder = (params: VendorParameter[]): VendorParameter[] => {
  return [...params].sort((a, b) => a.display_order - b.display_order);
};

export const extractParameterIds = (params: VendorParameter[]): string[] => {
  return params.map(p => p.parameter_id);
};