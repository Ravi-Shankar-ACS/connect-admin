// parameter.service.ts
// Business logic for parameter management - matches vendor.service.ts patterns

import db from '../config/database';
import {
  Parameter,
  CreateParameterData,
  UpdateParameterData,
  CloneParameterData,
  LinkVendorData,
  ParameterQuery,
  ParameterStats,
  ParameterDependencies,
  PaginatedParameters,
  ParameterStatus,
  VariableType,
  isValidVariableType,
  isValidParameterStatus,
  isValidParameterKey,
  isValidParameterName,
  isValidRange,
  isValidEnum,
  isValidConstantValue,
  generateParameterKey,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  ParameterError
} from '../models/Parameter.model';

export class ParameterService {
  // ============================================
  // CRUD OPERATIONS
  // ============================================

  /**
   * Create a new parameter
   */
  async createParameter(
    parameterData: CreateParameterData,
    userId?: string
  ): Promise<Parameter> {
    try {
      // Validate required fields
      if (!parameterData.name || !parameterData.variable_type) {
        throw new Error(ParameterError.INVALID_NAME);
      }

      // Validate name
      if (!isValidParameterName(parameterData.name)) {
        throw new Error(ParameterError.INVALID_NAME);
      }

      // Validate variable type
      if (!isValidVariableType(parameterData.variable_type)) {
        throw new Error(ParameterError.INVALID_TYPE);
      }

      // Generate key if not provided
      let finalKey = parameterData.key;
      if (!finalKey || !isValidParameterKey(finalKey)) {
        finalKey = generateParameterKey(parameterData.name);
      }

      // Validate key
      if (!isValidParameterKey(finalKey)) {
        throw new Error(ParameterError.INVALID_KEY);
      }

      // Validate status if provided
      if (parameterData.status && !isValidParameterStatus(parameterData.status)) {
        throw new Error(ParameterError.INVALID_STATUS);
      }

      // Validate type-specific data
      this.validateParameterData(parameterData);

      // Check if key already exists
      const existingKey = await this.checkKeyExists(finalKey);
      if (existingKey) {
        throw new Error(ParameterError.KEY_EXISTS);
      }

      // Check if name already exists
      const existingName = await this.checkNameExists(parameterData.name);
      if (existingName) {
        throw new Error(ParameterError.NAME_EXISTS);
      }

      // Build query
     const query = `
    INSERT INTO parameters (
        name, key, variable_type, is_constant,
        constant_value, range_min, range_max,
        enum_element_type, enum_values,
        pin_count, pin_type, unit, validation_rules, default_value,
        description, status, created_by_user_id
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    RETURNING *
    `;

      const values = [
        parameterData.name.trim(),
        finalKey,
        parameterData.variable_type,
        parameterData.is_constant || false,
        parameterData.constant_value !== undefined 
          ? JSON.stringify(parameterData.constant_value) 
          : null,
        parameterData.range_min,
        parameterData.range_max,
        parameterData.enum_element_type,
        parameterData.enum_values,
        parameterData.pin_count,
        parameterData.pin_type,
        parameterData.unit,
        parameterData.validation_rules,
        parameterData.default_value !== undefined 
          ? JSON.stringify(parameterData.default_value) 
          : null,
        parameterData.description || null,
        parameterData.status || 'active',
        userId
      ];

      const result = await db.query(query, values);
      const parameter = result.rows[0];

      // Log audit
      await this.logAudit({
        parameter_id: parameter.id,
        action: 'create',
        user_id: userId,
        after_state: parameter,
        changed_fields: ['name', 'key', 'variable_type', 'status']
      });

      return this.enrichParameter(parameter);
    } catch (error: any) {
      if (error.code === '23505') { // Unique violation
        if (error.constraint === 'parameters_key_unique') {
          throw new Error(ParameterError.KEY_EXISTS);
        }
      }
      throw new Error(`Failed to create parameter: ${error.message}`);
    }
  }

  /**
   * Get parameter by ID
   */
  async getParameterById(id: string): Promise<Parameter | null> {
    try {
      const query = `
        SELECT p.*, 
               COUNT(vp.vendor_id) as vendor_count
        FROM parameters p
        LEFT JOIN vendor_parameters vp ON p.id = vp.parameter_id
        WHERE p.id = $1 AND p.deleted_at IS NULL
        GROUP BY p.id
      `;
      
      const result = await db.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }

      return this.enrichParameter(result.rows[0]);
    } catch (error: any) {
      throw new Error(`Failed to get parameter: ${error.message}`);
    }
  }

  /**
   * Get parameter by key
   */
  async getParameterByKey(key: string): Promise<Parameter | null> {
    try {
      const query = `
        SELECT p.*, 
               COUNT(vp.vendor_id) as vendor_count
        FROM parameters p
        LEFT JOIN vendor_parameters vp ON p.id = vp.parameter_id
        WHERE p.key = $1 AND p.deleted_at IS NULL
        GROUP BY p.id
      `;
      
      const result = await db.query(query, [key]);
      return result.rows.length > 0 ? this.enrichParameter(result.rows[0]) : null;
    } catch (error: any) {
      throw new Error(`Failed to get parameter by key: ${error.message}`);
    }
  }

  /**
   * Update parameter
   */
  async updateParameter(
    id: string, 
    updateData: UpdateParameterData,
    userId?: string
  ): Promise<Parameter> {
    try {
      // Get existing parameter
      const existing = await this.getParameterById(id);
      if (!existing) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      // Check if parameter can be updated
      if (existing.status === 'inactive') {
        throw new Error('Cannot update an inactive parameter');
      }

      // Check immutability rules if parameter has vendors
      if (existing.vendor_count && existing.vendor_count > 0) {
        if (updateData.name && updateData.name !== existing.name) {
          throw new Error(ParameterError.KEY_IMMUTABLE);
        }
      }

      // Validate data
      this.validateUpdateData(updateData, existing);

      // Build dynamic update query
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      if (updateData.name !== undefined && updateData.name !== existing.name) {
        fields.push(`name = $${paramCount++}`);
        values.push(updateData.name.trim());
        
        // Check if new name exists
        const nameExists = await this.checkNameExists(updateData.name);
        if (nameExists && nameExists.id !== id) {
          throw new Error(ParameterError.NAME_EXISTS);
        }
      }

      if (updateData.is_constant !== undefined) {
        fields.push(`is_constant = $${paramCount++}`);
        values.push(updateData.is_constant);
      }

      if (updateData.constant_value !== undefined) {
        fields.push(`constant_value = $${paramCount++}`);
        values.push(JSON.stringify(updateData.constant_value));
      }

      if (updateData.range_min !== undefined) {
        fields.push(`range_min = $${paramCount++}`);
        values.push(updateData.range_min);
      }

      if (updateData.range_max !== undefined) {
        fields.push(`range_max = $${paramCount++}`);
        values.push(updateData.range_max);
      }

      if (updateData.enum_values !== undefined) {
        fields.push(`enum_values = $${paramCount++}`);
        values.push(updateData.enum_values);
      }

      if (updateData.pin_count !== undefined) {
        fields.push(`pin_count = $${paramCount++}`);
        values.push(updateData.pin_count);
      }

      if (updateData.pin_type !== undefined) {
        fields.push(`pin_type = $${paramCount++}`);
        values.push(updateData.pin_type);
      }

      if (updateData.unit !== undefined) {
        fields.push(`unit = $${paramCount++}`);
        values.push(updateData.unit);
      }

      if (updateData.validation_rules !== undefined) {
        fields.push(`validation_rules = $${paramCount++}`);
        values.push(updateData.validation_rules);
      }

      if (updateData.default_value !== undefined) {
        fields.push(`default_value = $${paramCount++}`);
        values.push(JSON.stringify(updateData.default_value));
      }

      if (updateData.description !== undefined) {
        fields.push(`description = $${paramCount++}`);
        values.push(updateData.description);
      }

      if (updateData.status !== undefined && updateData.status !== existing.status) {
        fields.push(`status = $${paramCount++}`);
        values.push(updateData.status);
      }

      // Add updated_by_user_id
      fields.push(`updated_by_user_id = $${paramCount++}`);
      values.push(userId);

      if (fields.length === 0) {
        return existing; // No changes
      }

      values.push(id); // Add ID as last parameter
      const query = `
        UPDATE parameters 
        SET ${fields.join(', ')}
        WHERE id = $${paramCount} AND deleted_at IS NULL
        RETURNING *
      `;

      const result = await db.query(query, values);
      const updatedParameter = result.rows[0];

      // Log audit
      await this.logAudit({
        parameter_id: id,
        action: 'update',
        user_id: userId,
        before_state: existing,
        after_state: updatedParameter,
        changed_fields: fields.map(f => f.split(' = ')[0])
      });

      return this.enrichParameter(updatedParameter);
    } catch (error: any) {
      throw new Error(`Failed to update parameter: ${error.message}`);
    }
  }

  /**
   * Delete parameter (soft delete by default)
   */
  async deleteParameter(
    id: string, 
    permanent: boolean = false,
    userId?: string
  ): Promise<boolean> {
    try {
      const parameter = await this.getParameterById(id);
      if (!parameter) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      if (permanent) {
        // Check dependencies first
        const dependencies = await this.checkDependencies(id);
        if (dependencies.hasDependencies) {
          throw new Error(ParameterError.HAS_DEPENDENCIES);
        }

        const query = `DELETE FROM parameters WHERE id = $1`;
        await db.query(query, [id]);

        // Log audit
        await this.logAudit({
          parameter_id: id,
          action: 'delete_attempt',
          user_id: userId,
          before_state: parameter,
          changed_fields: ['*']
        });
      } else {
        // Soft delete
        const query = `
          UPDATE parameters 
          SET deleted_at = NOW(), updated_by_user_id = $2
          WHERE id = $1 AND deleted_at IS NULL
        `;
        await db.query(query, [id, userId]);

        // Log audit
        await this.logAudit({
          parameter_id: id,
          action: 'deactivate',
          user_id: userId,
          before_state: parameter,
          changed_fields: ['deleted_at']
        });
      }

      return true;
    } catch (error: any) {
      throw new Error(`Failed to delete parameter: ${error.message}`);
    }
  }

  /**
   * Deactivate parameter (sets status to inactive)
   */
  async deactivateParameter(id: string, userId?: string): Promise<Parameter> {
    try {
      const query = `
        UPDATE parameters 
        SET status = 'inactive', updated_by_user_id = $2
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING *
      `;
      
      const result = await db.query(query, [id, userId]);
      
      if (result.rows.length === 0) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      const parameter = result.rows[0];

      // Log audit
      await this.logAudit({
        parameter_id: id,
        action: 'deactivate',
        user_id: userId,
        after_state: parameter,
        changed_fields: ['status']
      });

      return this.enrichParameter(parameter);
    } catch (error: any) {
      throw new Error(`Failed to deactivate parameter: ${error.message}`);
    }
  }

  /**
   * Activate parameter (sets status to active)
   */
  async activateParameter(id: string, userId?: string): Promise<Parameter> {
    try {
      const query = `
        UPDATE parameters 
        SET status = 'active', updated_by_user_id = $2
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING *
      `;
      
      const result = await db.query(query, [id, userId]);
      
      if (result.rows.length === 0) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      const parameter = result.rows[0];

      // Log audit
      await this.logAudit({
        parameter_id: id,
        action: 'activate',
        user_id: userId,
        after_state: parameter,
        changed_fields: ['status']
      });

      return this.enrichParameter(parameter);
    } catch (error: any) {
      throw new Error(`Failed to activate parameter: ${error.message}`);
    }
  }

  // ============================================
  // LIST & SEARCH OPERATIONS
  // ============================================

  /**
   * Get all parameters with pagination and filtering
   */
  async getAllParameters(options: ParameterQuery = {}): Promise<PaginatedParameters> {
    try {
      const {
        page = DEFAULT_PAGE,
        limit = DEFAULT_LIMIT,
        status,
        variable_type,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = options;

      // Validate limit
      const finalLimit = Math.min(limit, MAX_LIMIT);
      const offset = (page - 1) * finalLimit;
      
      // Build WHERE conditions
      const conditions = ['p.deleted_at IS NULL'];
      const params: any[] = [];
      let paramCount = 1;

      if (status) {
        conditions.push(`p.status = $${paramCount++}`);
        params.push(status);
      }

      if (variable_type) {
        conditions.push(`p.variable_type = $${paramCount++}`);
        params.push(variable_type);
      }

      if (search) {
        conditions.push(`(p.name ILIKE $${paramCount} OR p.key ILIKE $${paramCount} OR p.validation_rules ILIKE $${paramCount})`);
        params.push(`%${search}%`);
        paramCount++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Count total
      const countQuery = `
        SELECT COUNT(*) 
        FROM parameters p
        ${whereClause}
      `;
      
      const countResult = await db.query(countQuery, params);
      const total = parseInt(countResult.rows[0].count);

      // Get paginated results
      const query = `
        SELECT p.*, 
               COUNT(vp.vendor_id) as vendor_count
        FROM parameters p
        LEFT JOIN vendor_parameters vp ON p.id = vp.parameter_id
        ${whereClause}
        GROUP BY p.id
        ORDER BY p.${this.getSortField(sortBy)} ${sortOrder.toUpperCase()}
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;
      
      const result = await db.query(query, [...params, finalLimit, offset]);
      
      // Enrich parameters - FIXED: Added type annotation for row
      const parameters = await Promise.all(
        result.rows.map((row: any) => this.enrichParameter(row))
      );

      return {
        parameters,
        pagination: {
          page,
          limit: finalLimit,
          total,
          totalPages: Math.ceil(total / finalLimit),
          hasNext: page < Math.ceil(total / finalLimit),
          hasPrevious: page > 1
        }
      };
    } catch (error: any) {
      throw new Error(`Failed to get parameters: ${error.message}`);
    }
  }

  // ============================================
  // VENDOR LINKING OPERATIONS
  // ============================================

  /**
   * Link parameter to vendor
   */
  async linkToVendor(
    parameterId: string,
    vendorId: string,
    linkData: LinkVendorData,
    userId?: string
  ): Promise<boolean> {
    try {
      // Check if parameter exists and is active
      const parameter = await this.getParameterById(parameterId);
      if (!parameter) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      if (parameter.status !== 'active') {
        throw new Error('Cannot link inactive parameter to vendor');
      }

      // Check if vendor exists
      const vendorQuery = `SELECT id, name FROM vendors WHERE id = $1 AND deleted_at IS NULL`;
      const vendorResult = await db.query(vendorQuery, [vendorId]);
      
      if (vendorResult.rows.length === 0) {
        throw new Error('Vendor not found');
      }

      // Check if already linked
      const existingLinkQuery = `
        SELECT * FROM vendor_parameters 
        WHERE parameter_id = $1 AND vendor_id = $2
      `;
      const existingLink = await db.query(existingLinkQuery, [parameterId, vendorId]);
      
      if (existingLink.rows.length > 0) {
        throw new Error('Parameter is already linked to this vendor');
      }

      // Create link
      const query = `
        INSERT INTO vendor_parameters (
          vendor_id, parameter_id, is_required, 
          default_value, validation_rules, display_order,
          linked_by_user_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `;

      const values = [
        vendorId,
        parameterId,
        linkData.is_required || false,
        linkData.default_value ? JSON.stringify(linkData.default_value) : null,
        linkData.validation_rules ? JSON.stringify(linkData.validation_rules) : null,
        linkData.display_order || 0,
        userId
      ];

      await db.query(query, values);

      // Log audit - FIXED: Removed duplicate vendor_id in after_state
      await this.logAudit({
        parameter_id: parameterId,
        action: 'link_vendor',
        user_id: userId,
        vendor_id: vendorId,
        after_state: { ...linkData }
      });

      return true;
    } catch (error: any) {
      throw new Error(`Failed to link parameter to vendor: ${error.message}`);
    }
  }

  /**
   * Unlink parameter from vendor
   */
  async unlinkFromVendor(
    parameterId: string,
    vendorId: string,
    userId?: string
  ): Promise<boolean> {
    try {
      const query = `
        DELETE FROM vendor_parameters 
        WHERE parameter_id = $1 AND vendor_id = $2
        RETURNING *
      `;

      const result = await db.query(query, [parameterId, vendorId]);
      
      if (result.rows.length === 0) {
        throw new Error('Parameter is not linked to this vendor');
      }

      // Log audit
      await this.logAudit({
        parameter_id: parameterId,
        action: 'unlink_vendor',
        user_id: userId,
        vendor_id: vendorId,
        before_state: result.rows[0]
      });

      return true;
    } catch (error: any) {
      throw new Error(`Failed to unlink parameter from vendor: ${error.message}`);
    }
  }

  /**
   * Get vendors linked to parameter
   */
  async getLinkedVendors(parameterId: string): Promise<any[]> {
    try {
      const query = `
        SELECT v.*, 
               vp.is_required, vp.default_value, vp.validation_rules,
               vp.display_order, vp.linked_at
        FROM vendors v
        JOIN vendor_parameters vp ON v.id = vp.vendor_id
        WHERE vp.parameter_id = $1 AND v.deleted_at IS NULL
        ORDER BY vp.display_order, v.name
      `;

      const result = await db.query(query, [parameterId]);
      return result.rows;
    } catch (error: any) {
      throw new Error(`Failed to get linked vendors: ${error.message}`);
    }
  }

  // ============================================
  // UTILITY OPERATIONS
  // ============================================

  /**
   * Clone parameter
   */
  async cloneParameter(
    sourceId: string,
    cloneData: CloneParameterData,
    userId?: string
  ): Promise<Parameter> {
    try {
      // Get source parameter
      const source = await this.getParameterById(sourceId);
      if (!source) {
        throw new Error(ParameterError.NOT_FOUND);
      }

      // Validate new key
      if (!isValidParameterKey(cloneData.key)) {
        throw new Error(ParameterError.INVALID_KEY);
      }

      // Check if key already exists
      const existingKey = await this.checkKeyExists(cloneData.key);
      if (existingKey) {
        throw new Error(ParameterError.KEY_EXISTS);
      }

      // Create clone data
      const cloneParameterData: CreateParameterData = {
        name: cloneData.name,
        key: cloneData.key,
        variable_type: source.variable_type,
        is_constant: source.is_constant,
        constant_value: source.constant_value,
        range_min: source.range_min,
        range_max: source.range_max,
        enum_element_type: source.enum_element_type,
        enum_values: source.enum_values ? [...source.enum_values] : undefined,
        pin_count: source.pin_count,
        pin_type: source.pin_type,
        unit: source.unit,
        validation_rules: source.validation_rules,
        default_value: source.default_value,
        description: source.description,
        status: 'active' // Clones are always active initially
      };

      // Create the clone
      const cloned = await this.createParameter(cloneParameterData, userId);

      // Log audit
      await this.logAudit({
        parameter_id: cloned.id,
        action: 'clone',
        user_id: userId,
        before_state: { source_id: sourceId, source_name: source.name },
        after_state: cloned,
        changed_fields: ['name', 'key']
      });

      return cloned;
    } catch (error: any) {
      throw new Error(`Failed to clone parameter: ${error.message}`);
    }
  }

  /**
   * Check parameter dependencies
   */
  async checkDependencies(parameterId: string): Promise<ParameterDependencies> {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT vp.vendor_id) as vendor_count,
          COUNT(vp.*) as mapping_count,
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'id', v.id,
              'name', v.name,
              'code', v.code,
              'status', v.status,
              'linked_at', vp.linked_at
            )
          ) as vendors
        FROM vendor_parameters vp
        JOIN vendors v ON vp.vendor_id = v.id
        WHERE vp.parameter_id = $1 AND v.deleted_at IS NULL
      `;

      const result = await db.query(query, [parameterId]);
      const row = result.rows[0];
      
      return {
        hasDependencies: (row?.vendor_count || 0) > 0,
        details: {
          vendors: parseInt(row?.vendor_count || 0),
          vendor_parameters: parseInt(row?.mapping_count || 0)
        },
        linked_vendors: row?.vendors || []
      };
    } catch (error: any) {
      throw new Error(`Failed to check dependencies: ${error.message}`);
    }
  }

  /**
   * Get parameter statistics
   */
  async getParameterStats(): Promise<ParameterStats> {
    try {
      const totalQuery = `
        SELECT COUNT(*) 
        FROM parameters 
        WHERE deleted_at IS NULL
      `;
      
      const statusQuery = `
        SELECT status, COUNT(*) 
        FROM parameters 
        WHERE deleted_at IS NULL 
        GROUP BY status
      `;
      
      const typeQuery = `
        SELECT variable_type, COUNT(*) 
        FROM parameters 
        WHERE deleted_at IS NULL 
        GROUP BY variable_type
      `;

      const [totalResult, statusResult, typeResult] = await Promise.all([
        db.query(totalQuery),
        db.query(statusQuery),
        db.query(typeQuery)
      ]);

      const total = parseInt(totalResult.rows[0].count);
      
      // Initialize stats
      const byStatus: Record<ParameterStatus, number> = {
        active: 0,
        inactive: 0
      };
      
      const byType: Record<VariableType, number> = {
        STRING: 0,
        INTEGER: 0,
        FLOAT: 0,
        BOOLEAN: 0,
        ARRAY: 0,
        INTEGER_RANGE: 0,
        FLOAT_RANGE: 0,
        ENUM: 0,
        JSON: 0
      };

      // Fill status counts
      statusResult.rows.forEach((row: any) => {
        byStatus[row.status as ParameterStatus] = parseInt(row.count);
      });

      // Fill type counts
      typeResult.rows.forEach((row: any) => {
        byType[row.variable_type as VariableType] = parseInt(row.count);
      });

      return { total, byStatus, byType };
    } catch (error: any) {
      throw new Error(`Failed to get parameter stats: ${error.message}`);
    }
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Validate parameter data on create
   */
  private validateParameterData(data: CreateParameterData): void {
    // Validate range
    if ((data.variable_type === 'INTEGER_RANGE' || data.variable_type === 'FLOAT_RANGE')) {
      if (!isValidRange(data.range_min, data.range_max)) {
        throw new Error(ParameterError.INVALID_RANGE);
      }
    }

    // Validate enum
    if (data.variable_type === 'ENUM') {
      if (!isValidEnum(data.enum_element_type, data.enum_values)) {
        throw new Error(ParameterError.INVALID_ENUM);
      }
    }

    // Validate constant value
    if (data.is_constant && data.constant_value !== undefined) {
      if (!isValidConstantValue(data.constant_value, data.variable_type)) {
        throw new Error(ParameterError.INVALID_CONSTANT);
      }
    }
  }

  /**
   * Validate update data
   */
  private validateUpdateData(data: UpdateParameterData, existing: Parameter): void {
    // Validate range if provided
    if (data.range_min !== undefined || data.range_max !== undefined) {
      const min = data.range_min !== undefined ? data.range_min : existing.range_min;
      const max = data.range_max !== undefined ? data.range_max : existing.range_max;
      
      if (!isValidRange(min, max)) {
        throw new Error(ParameterError.INVALID_RANGE);
      }
    }

    // Validate constant value if provided
    if (data.is_constant && data.constant_value !== undefined) {
      if (!isValidConstantValue(data.constant_value, existing.variable_type)) {
        throw new Error(ParameterError.INVALID_CONSTANT);
      }
    }
  }

  /**
   * Check if key exists
   */
  private async checkKeyExists(key: string): Promise<Parameter | null> {
    const query = `SELECT id, name FROM parameters WHERE key = $1 AND deleted_at IS NULL`;
    const result = await db.query(query, [key]);
    return result.rows[0] || null;
  }

  /**
   * Check if name exists
   */
  private async checkNameExists(name: string): Promise<Parameter | null> {
    const query = `SELECT id, name FROM parameters WHERE name = $1 AND deleted_at IS NULL`;
    const result = await db.query(query, [name]);
    return result.rows[0] || null;
  }

  /**
   * Enrich parameter with additional data
   */
  private async enrichParameter(parameter: any): Promise<Parameter> {
    if (!parameter) return parameter;

    // Parse JSON fields
    if (parameter.constant_value && typeof parameter.constant_value === 'string') {
      try {
        parameter.constant_value = JSON.parse(parameter.constant_value);
      } catch {
        // Keep as string if not valid JSON
      }
    }

    if (parameter.default_value && typeof parameter.default_value === 'string') {
      try {
        parameter.default_value = JSON.parse(parameter.default_value);
      } catch {
        // Keep as string if not valid JSON
      }
    }

    // Convert dates
    if (parameter.created_at) {
      parameter.created_at = new Date(parameter.created_at);
    }
    if (parameter.updated_at) {
      parameter.updated_at = new Date(parameter.updated_at);
    }
    if (parameter.deleted_at) {
      parameter.deleted_at = new Date(parameter.deleted_at);
    }

    // Ensure vendor_count is a number
    if (parameter.vendor_count !== undefined) {
      parameter.vendor_count = parseInt(parameter.vendor_count) || 0;
    }

    return parameter as Parameter;
  }

  /**
   * Get sort field (sanitize input)
   */
  private getSortField(sortBy: string): string {
    const validFields = ['name', 'created_at', 'updated_at', 'key'];
    return validFields.includes(sortBy) ? sortBy : 'created_at';
  }

  /**
   * Log audit trail
   */
  private async logAudit(data: {
    parameter_id: string;
    action: string;
    user_id?: string;
    before_state?: any;
    after_state?: any;
    changed_fields?: string[];
    vendor_id?: string;
  }): Promise<void> {
    try {
      const query = `
        INSERT INTO parameter_audit_logs (
          parameter_id, action, user_id, user_email,
          before_state, after_state, changed_fields,
          vendor_id, ip_address, user_agent
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `;

      // Get user email if user_id provided
      let userEmail = null;
      if (data.user_id) {
        const userQuery = `SELECT email FROM users WHERE id = $1`;
        const userResult = await db.query(userQuery, [data.user_id]);
        userEmail = userResult.rows[0]?.email || null;
      }

      const values = [
        data.parameter_id,
        data.action,
        data.user_id,
        userEmail,
        data.before_state ? JSON.stringify(data.before_state) : null,
        data.after_state ? JSON.stringify(data.after_state) : null,
        data.changed_fields,
        data.vendor_id,
        null, // ip_address (could be passed from request)
        null  // user_agent (could be passed from request)
      ];

      await db.query(query, values);
    } catch (error) {
      console.error('Failed to log audit:', error);
      // Don't throw - audit failure shouldn't break main operation
    }
  }
}

// Export singleton instance (matching vendor pattern)
export default new ParameterService();