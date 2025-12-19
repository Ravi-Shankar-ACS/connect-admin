import db from '../config/database';
import { 
  Vendor, 
  VendorStatus, 
  IndustryType, 
  VendorAuthConfig,
  generateVendorCode,
  isValidIndustry,
  isValidStatus,
  AuthType
} from '../models/Vendor.model';

export class VendorService {
  // ========== CRUD Operations ==========
  
  async createVendor(vendorData: {
    name: string;
    industry: IndustryType;
    description?: string;
    code?: string;
    status?: VendorStatus;
    image_url?: string;
    image_hash?: string;
    image_size_bytes?: number;
    image_mime_type?: string;
    created_by?: string;
  }): Promise<Vendor> {
    try {
      // Generate code if not provided
      const code = vendorData.code || generateVendorCode(vendorData.name);
      
      const query = `
        INSERT INTO vendors (
          name, code, industry, description, status, 
          image_url, image_hash, image_size_bytes, image_mime_type
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;
      
      const values = [
        vendorData.name.trim(),
        code,
        vendorData.industry,
        vendorData.description?.trim() || '',
        vendorData.status || 'pending',
        vendorData.image_url,
        vendorData.image_hash,
        vendorData.image_size_bytes,
        vendorData.image_mime_type
      ];
      
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      if (error.code === '23505') { // Unique violation
        if (error.constraint === 'vendors_name_key') {
          throw new Error(`Vendor with name "${vendorData.name}" already exists`);
        }
        if (error.constraint === 'vendors_code_key') {
          throw new Error(`Vendor with code "${vendorData.code}" already exists`);
        }
      }
      throw new Error(`Failed to create vendor: ${error.message}`);
    }
  }

  async getVendorById(id: string): Promise<Vendor | null> {
    try {
      const query = `
        SELECT * FROM vendors 
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await db.query(query, [id]);
      return result.rows[0] || null;
    } catch (error: any) {
      throw new Error(`Failed to get vendor: ${error.message}`);
    }
  }

  async updateVendor(id: string, updateData: {
    name?: string;
    description?: string;
    industry?: IndustryType;
    status?: VendorStatus;
    image_url?: string;
    image_hash?: string;
    image_size_bytes?: number;
    image_mime_type?: string;
  }): Promise<Vendor> {
    try {
      const vendor = await this.getVendorById(id);
      if (!vendor) {
        throw new Error(`Vendor with ID ${id} not found`);
      }

      // Check if vendor can be updated
      if (vendor.status === 'inactive') {
        throw new Error('Cannot update an inactive vendor');
      }

      // Build dynamic update query
      const fields = [];
      const values = [];
      let paramCount = 1;

      if (updateData.name !== undefined) {
        fields.push(`name = $${paramCount++}`);
        values.push(updateData.name.trim());
      }
      if (updateData.description !== undefined) {
        fields.push(`description = $${paramCount++}`);
        values.push(updateData.description.trim());
      }
      if (updateData.industry !== undefined) {
        fields.push(`industry = $${paramCount++}`);
        values.push(updateData.industry);
      }
      if (updateData.status !== undefined) {
        fields.push(`status = $${paramCount++}`);
        values.push(updateData.status);
      }
      if (updateData.image_url !== undefined) {
        fields.push(`image_url = $${paramCount++}`);
        values.push(updateData.image_url);
      }
      if (updateData.image_hash !== undefined) {
        fields.push(`image_hash = $${paramCount++}`);
        values.push(updateData.image_hash);
      }
      if (updateData.image_size_bytes !== undefined) {
        fields.push(`image_size_bytes = $${paramCount++}`);
        values.push(updateData.image_size_bytes);
      }
      if (updateData.image_mime_type !== undefined) {
        fields.push(`image_mime_type = $${paramCount++}`);
        values.push(updateData.image_mime_type);
      }

      if (fields.length === 0) {
        return vendor; // No changes
      }

      values.push(id); // Add ID as last parameter
      const query = `
        UPDATE vendors 
        SET ${fields.join(', ')} 
        WHERE id = $${paramCount} AND deleted_at IS NULL
        RETURNING *
      `;

      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      throw new Error(`Failed to update vendor: ${error.message}`);
    }
  }

  async deleteVendor(id: string, permanent: boolean = false): Promise<boolean> {
    try {
      if (permanent) {
        // Check dependencies first
        const dependencies = await this.checkDependencies(id);
        if (dependencies.hasDependencies) {
          throw new Error(`Cannot delete vendor with dependencies: ${JSON.stringify(dependencies.details)}`);
        }

        const query = `DELETE FROM vendors WHERE id = $1`;
        await db.query(query, [id]);
      } else {
        // Soft delete
        const query = `UPDATE vendors SET deleted_at = NOW() WHERE id = $1`;
        await db.query(query, [id]);
      }
      return true;
    } catch (error: any) {
      throw new Error(`Failed to delete vendor: ${error.message}`);
    }
  }

  async deactivateVendor(id: string): Promise<Vendor> {
    try {
      const query = `
        UPDATE vendors 
        SET status = 'inactive' 
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING *
      `;
      const result = await db.query(query, [id]);
      
      if (result.rows.length === 0) {
        throw new Error(`Vendor with ID ${id} not found`);
      }
      
      return result.rows[0];
    } catch (error: any) {
      throw new Error(`Failed to deactivate vendor: ${error.message}`);
    }
  }

  async activateVendor(id: string): Promise<Vendor> {
    try {
      const query = `
        UPDATE vendors 
        SET status = 'active' 
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING *
      `;
      const result = await db.query(query, [id]);
      
      if (result.rows.length === 0) {
        throw new Error(`Vendor with ID ${id} not found`);
      }
      
      return result.rows[0];
    } catch (error: any) {
      throw new Error(`Failed to activate vendor: ${error.message}`);
    }
  }

  // ========== List & Search ==========
  
async getAllVendors(options: {
  page?: number;
  limit?: number;
  status?: VendorStatus[];
  industry?: IndustryType[];
  search?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at';
  sortOrder?: 'asc' | 'desc';
} = {}): Promise<{ vendors: Vendor[]; total: number }> {
  try {
    const {
      page = 1,
      limit = 25,
      status,
      industry,
      search,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = options;

    const offset = (page - 1) * limit;
    
    // Build WHERE conditions
    const conditions = ['v.deleted_at IS NULL'];
    const params: any[] = [];
    let paramCount = 1;

    if (status && status.length > 0) {
      conditions.push(`v.status = ANY($${paramCount++})`);
      params.push(status);
    }

    if (industry && industry.length > 0) {
      conditions.push(`v.industry = ANY($${paramCount++})`);
      params.push(industry);
    }

    if (search) {
      conditions.push(`(v.name ILIKE $${paramCount} OR v.code ILIKE $${paramCount} OR v.description ILIKE $${paramCount})`);
      params.push(`%${search}%`);
      paramCount++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total
    const countQuery = `SELECT COUNT(*) FROM vendors v ${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // ✅ CRITICAL: Get paginated results WITH parameter_count
    const query = `
      SELECT v.*,
             COUNT(DISTINCT vp.parameter_id) as parameter_count
      FROM vendors v
      LEFT JOIN vendor_parameters vp ON v.id = vp.vendor_id
      ${whereClause}
      GROUP BY v.id
      ORDER BY v.${sortBy} ${sortOrder.toUpperCase()}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    const result = await db.query(query, [...params, limit, offset]);
    
    return {
      vendors: result.rows,
      total
    };
  } catch (error: any) {
    throw new Error(`Failed to get vendors: ${error.message}`);
  }
}

  // ========== Dependency Checks ==========
  
  async checkDependencies(vendorId: string): Promise<{
    hasDependencies: boolean;
    details: {
      parameters: number;
      devices: number;
      syncs: number;
    };
  }> {
    try {
      const queries = [
        // Count parameters linked to vendor
        db.query('SELECT COUNT(*) FROM vendor_parameters WHERE vendor_id = $1', [vendorId]),
        // Count sync history entries
        db.query('SELECT COUNT(*) FROM vendor_sync_history WHERE vendor_id = $1', [vendorId])
      ];

      const results = await Promise.all(queries);
      
      const parameterCount = parseInt(results[0].rows[0].count);
      const syncCount = parseInt(results[1].rows[0].count);
      
      // Note: devices count would come from devices table (not created yet)
      const deviceCount = 0;

      return {
        hasDependencies: parameterCount > 0 || syncCount > 0 || deviceCount > 0,
        details: {
          parameters: parameterCount,
          devices: deviceCount,
          syncs: syncCount
        }
      };
    } catch (error: any) {
      throw new Error(`Failed to check dependencies: ${error.message}`);
    }
  }

  // ========== Statistics ==========
  
 // Replace the getVendorStats method with this:

async getVendorStats(): Promise<{
  total: number;
  byStatus: Record<VendorStatus, number>;
  byIndustry: Record<IndustryType, number>;
}> {
  try {
    const totalQuery = `SELECT COUNT(*) FROM vendors WHERE deleted_at IS NULL`;
    const statusQuery = `SELECT status, COUNT(*) FROM vendors WHERE deleted_at IS NULL GROUP BY status`;
    const industryQuery = `SELECT industry, COUNT(*) FROM vendors WHERE deleted_at IS NULL GROUP BY industry`;

    const [totalResult, statusResult, industryResult] = await Promise.all([
      db.query(totalQuery),
      db.query(statusQuery),
      db.query(industryQuery)
    ]);

    const total = parseInt(totalResult.rows[0].count);
    
    const byStatus: Record<VendorStatus, number> = {
      active: 0,
      inactive: 0,
      pending: 0
    };
    
    statusResult.rows.forEach((row: any) => {
      byStatus[row.status as VendorStatus] = parseInt(row.count);
    });

    // Initialize with all industry types set to 0
    const byIndustry: Record<IndustryType, number> = {
      manufacturing: 0,
      energy: 0,
      healthcare: 0,
      transportation: 0,
      agriculture: 0,
      smart_city: 0,
      retail: 0,
      environmental: 0,
      logistics: 0,
      security: 0,
      water_management: 0,
      other: 0
    };
    
    industryResult.rows.forEach((row: any) => {
      byIndustry[row.industry as IndustryType] = parseInt(row.count);
    });

    return { total, byStatus, byIndustry };
  } catch (error: any) {
    throw new Error(`Failed to get vendor stats: ${error.message}`);
  }
}
  // ========== Auth Config Management ==========
  
  async getVendorAuthConfig(vendorId: string): Promise<VendorAuthConfig | null> {
    try {
      const query = `SELECT * FROM vendor_auth_configs WHERE vendor_id = $1`;
      const result = await db.query(query, [vendorId]);
      return result.rows[0] || null;
    } catch (error: any) {
      throw new Error(`Failed to get vendor auth config: ${error.message}`);
    }
  }

  async saveVendorAuthConfig(authConfig: {
    vendor_id: string;
    auth_type: AuthType;
    is_enabled: boolean;
    oauth2_client_id?: string;
    oauth2_client_secret_encrypted?: string;
    oauth2_auth_url?: string;
    oauth2_token_url?: string;
    oauth2_redirect_url?: string;
    oauth2_scope?: string;
    api_key_name?: string;
    api_key_value_encrypted?: string;
    api_key_header_name?: string;
    basic_auth_username?: string;
    basic_auth_password_encrypted?: string;
    jwt_secret_encrypted?: string;
    jwt_issuer?: string;
    jwt_audience?: string;
    created_by_user_id?: string;
  }): Promise<VendorAuthConfig> {
    try {
      // Check if vendor exists
      const vendor = await this.getVendorById(authConfig.vendor_id);
      if (!vendor) {
        throw new Error(`Vendor with ID ${authConfig.vendor_id} not found`);
      }

      // Check if config already exists for this vendor + auth type
      const existingQuery = `
        SELECT * FROM vendor_auth_configs 
        WHERE vendor_id = $1 AND auth_type = $2
      `;
      const existingResult = await db.query(existingQuery, [
        authConfig.vendor_id, 
        authConfig.auth_type
      ]);

      if (existingResult.rows.length > 0) {
        // Update existing
        const updateFields = [];
        const values = [];
        let paramCount = 1;

        for (const [key, value] of Object.entries(authConfig)) {
          if (key !== 'vendor_id' && key !== 'auth_type' && value !== undefined) {
            updateFields.push(`${key} = $${paramCount++}`);
            values.push(value);
          }
        }

        values.push(authConfig.vendor_id, authConfig.auth_type);
        
        const updateQuery = `
          UPDATE vendor_auth_configs 
          SET ${updateFields.join(', ')}, updated_at = NOW()
          WHERE vendor_id = $${paramCount++} AND auth_type = $${paramCount}
          RETURNING *
        `;

        const result = await db.query(updateQuery, values);
        return result.rows[0];
      } else {
        // Insert new
        const fields = Object.keys(authConfig);
        const placeholders = fields.map((_, i) => `$${i + 1}`);
        const values = Object.values(authConfig);

        const insertQuery = `
          INSERT INTO vendor_auth_configs (${fields.join(', ')})
          VALUES (${placeholders.join(', ')})
          RETURNING *
        `;

        const result = await db.query(insertQuery, values);
        return result.rows[0];
      }
    } catch (error: any) {
      throw new Error(`Failed to save vendor auth config: ${error.message}`);
    }
  }

  // ========== Validation Methods ==========
  
  validateVendorData(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.name || data.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters');
    }

    if (data.name && data.name.trim().length > 255) {
      errors.push('Name must not exceed 255 characters');
    }

    if (data.industry && !isValidIndustry(data.industry)) {
      errors.push('Invalid industry type');
    }

    if (data.status && !isValidStatus(data.status)) {
      errors.push('Invalid status');
    }

    if (data.code && !/^[A-Z0-9_-]{2,50}$/.test(data.code)) {
      errors.push('Code must contain only uppercase letters, numbers, dashes, and underscores (2-50 characters)');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new VendorService();