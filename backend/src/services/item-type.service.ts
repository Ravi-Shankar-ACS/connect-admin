// src/services/item-type.service.ts - FIXED VERSION

import db from '../config/database';
import { 
  ItemTypeWithCounts,
  ItemTypeDetail,
  ItemTypeStats,
  ItemTypeDependencies,
  CreateItemTypeRequest,
  UpdateItemTypeRequest,
  ItemTypeQuery,
  PaginatedItemTypesResponse,
  ItemTypeError
} from '../models/ItemType.model';

// ============================================
// ITEM TYPE SERVICE - FIXED
// ============================================

class ItemTypeService {

  // ========== CREATE ITEM TYPE ==========
  async createItemType(data: CreateItemTypeRequest, userId: string): Promise<ItemTypeWithCounts> {
    try {
      // 1. Validate vendor exists and is active
      const vendorResult = await db.query(
        'SELECT id, status, name, code FROM vendors WHERE id = $1 AND deleted_at IS NULL',
        [data.vendor_id]
      );
      
      if (vendorResult.rows.length === 0) {
        throw new Error(ItemTypeError.VENDOR_NOT_FOUND);
      }
      
      if (vendorResult.rows[0].status !== 'active') {
        throw new Error(ItemTypeError.VENDOR_NOT_ACTIVE);
      }
      
      // 2. Check for duplicate name within vendor
      const duplicateCheck = await db.query(
        'SELECT id FROM item_types WHERE vendor_id = $1 AND LOWER(name) = LOWER($2) AND deleted_at IS NULL',
        [data.vendor_id, data.name]
      );
      
      if (duplicateCheck.rows.length > 0) {
        throw new Error(ItemTypeError.DUPLICATE_NAME);
      }
      
      // 3. Create Item Type
      const itemTypeResult = await db.query(`
        INSERT INTO item_types (
          name, vendor_id, description, image_url, synonyms,
          default_communication_policy_id, default_messaging_policy_id,
          status, created_by_user_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [
        data.name.trim(),
        data.vendor_id,
        data.description?.trim() || null,
        data.image_url || null,
        data.synonyms || [],
        data.default_communication_policy_id || null,
        data.default_messaging_policy_id || null,
        'active',
        userId
      ]);
      
      const itemType = itemTypeResult.rows[0];
      
      // 4. Link Parameters (if provided)
      if (data.parameters && data.parameters.length > 0) {
        for (const param of data.parameters) {
          // Validate parameter exists
          const paramResult = await db.query(
            'SELECT id FROM parameters WHERE id = $1 AND deleted_at IS NULL AND status = $2',
            [param.parameter_id, 'active']
          );
          
          if (paramResult.rows.length === 0) {
            throw new Error(`${ItemTypeError.PARAMETER_NOT_FOUND}: ${param.parameter_id}`);
          }
          
          // Link parameter to item type
          await db.query(`
            INSERT INTO item_type_parameters (
              item_type_id, parameter_id, is_required, 
              default_value, display_order, linked_by_user_id
            ) VALUES ($1, $2, $3, $4, $5, $6)
          `, [
            itemType.id,
            param.parameter_id,
            param.is_required || false,
            param.default_value ? JSON.stringify(param.default_value) : null,
            param.display_order || 0,
            userId
          ]);
        }
      }
      
      // 5. Audit Log
      await db.query(`
        INSERT INTO item_type_audit_logs (
          item_type_id, action, user_id, after_state, vendor_id
        ) VALUES ($1, $2, $3, $4, $5)
      `, [
        itemType.id,
        'create',
        userId,
        JSON.stringify(itemType),
        data.vendor_id
      ]);
      
      // 6. Return with counts
      return {
        ...itemType,
        vendor_name: vendorResult.rows[0].name,
        vendor_code: vendorResult.rows[0].code,
        parameters_count: data.parameters?.length || 0,
        items_count: 0
      };
      
    } catch (error) {
      throw error;
    }
  }

  // ========== GET ALL ITEM TYPES (WITH PAGINATION) - FIXED ==========
  async getAllItemTypes(query: ItemTypeQuery): Promise<PaginatedItemTypesResponse> {
    const {
      page = 1,
      limit = 25,
      status,
      vendor_id,
      search,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = query;

    const offset = (page - 1) * limit;
    
    // Build WHERE clause with proper parameterized queries
    const conditions: string[] = ['it.deleted_at IS NULL'];
    const params: any[] = [];
    let paramIndex = 1;

    if (status && status !== 'all') {
      conditions.push(`it.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (vendor_id) {
      conditions.push(`it.vendor_id = $${paramIndex}`);
      params.push(vendor_id);
      paramIndex++;
    }

    if (search) {
      conditions.push(`(
        LOWER(it.name) LIKE LOWER($${paramIndex}) OR 
        LOWER(it.description) LIKE LOWER($${paramIndex}) OR
        LOWER(v.name) LIKE LOWER($${paramIndex})
      )`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count query - FIXED
    const countResult = await db.query(`
      SELECT COUNT(*) as total
      FROM item_types it
      LEFT JOIN vendors v ON it.vendor_id = v.id
      ${whereClause}
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Data query with counts - FIXED
    const dataResult = await db.query(`
      SELECT 
        it.*,
        v.name as vendor_name,
        v.code as vendor_code,
        COUNT(DISTINCT itp.parameter_id) as parameters_count,
        COUNT(DISTINCT i.id) as items_count
      FROM item_types it
      LEFT JOIN vendors v ON it.vendor_id = v.id
      LEFT JOIN item_type_parameters itp ON it.id = itp.item_type_id
      LEFT JOIN items i ON it.id = i.item_type_id
      ${whereClause}
      GROUP BY it.id, v.name, v.code
      ORDER BY it.${this.validateSortField(sortBy)} ${sortOrder.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    return {
      item_types: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
        has_next: page < Math.ceil(total / limit),
        has_previous: page > 1
      }
    };
  }

  // Helper method to validate sort field
  private validateSortField(field: string): string {
    const allowedFields = ['name', 'created_at', 'updated_at', 'status'];
    return allowedFields.includes(field) ? field : 'created_at';
  }

  // ========== GET ITEM TYPE BY ID ==========
  async getItemTypeById(id: string): Promise<ItemTypeDetail> {
    const result = await db.query(`
      SELECT 
        it.*,
        v.name as vendor_name,
        v.code as vendor_code,
        COUNT(DISTINCT itp.parameter_id) as parameters_count,
        COUNT(DISTINCT i.id) as items_count
      FROM item_types it
      LEFT JOIN vendors v ON it.vendor_id = v.id
      LEFT JOIN item_type_parameters itp ON it.id = itp.item_type_id
      LEFT JOIN items i ON it.id = i.item_type_id
      WHERE it.id = $1 AND it.deleted_at IS NULL
      GROUP BY it.id, v.name, v.code
    `, [id]);

    if (result.rows.length === 0) {
      throw new Error(ItemTypeError.NOT_FOUND);
    }

    const itemType = result.rows[0];

    // Get linked parameters
    const paramsResult = await db.query(`
      SELECT 
        p.id,
        p.name,
        p.key,
        p.variable_type,
        itp.is_required,
        itp.default_value,
        itp.display_order
      FROM item_type_parameters itp
      JOIN parameters p ON itp.parameter_id = p.id
      WHERE itp.item_type_id = $1
      ORDER BY itp.display_order, p.name
    `, [id]);

    return {
      ...itemType,
      parameters: paramsResult.rows
    };
  }

  // ========== UPDATE ITEM TYPE - FIXED ==========
  async updateItemType(id: string, data: UpdateItemTypeRequest, userId: string): Promise<ItemTypeWithCounts> {
    try {
      // Get current item type
      const currentResult = await db.query(
        'SELECT * FROM item_types WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      
      if (currentResult.rows.length === 0) {
        throw new Error(ItemTypeError.NOT_FOUND);
      }
      
      const current = currentResult.rows[0];
      
      // Check if locked and trying to change restricted fields
      if (current.status === 'locked') {
        if (data.name && data.name !== current.name) {
          throw new Error(ItemTypeError.LOCKED);
        }
      }
      
      // Build update query - FIXED parameterized query
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;
      
      if (data.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        params.push(data.name.trim());
        paramIndex++;
      }
      
      if (data.description !== undefined) {
        updates.push(`description = $${paramIndex}`);
        params.push(data.description?.trim() || null);
        paramIndex++;
      }
      
      if (data.image_url !== undefined) {
        updates.push(`image_url = $${paramIndex}`);
        params.push(data.image_url || null);
        paramIndex++;
      }
      
      if (data.synonyms !== undefined) {
        updates.push(`synonyms = $${paramIndex}`);
        params.push(data.synonyms);
        paramIndex++;
      }
      
      if (data.default_communication_policy_id !== undefined) {
        updates.push(`default_communication_policy_id = $${paramIndex}`);
        params.push(data.default_communication_policy_id || null);
        paramIndex++;
      }
      
      if (data.default_messaging_policy_id !== undefined) {
        updates.push(`default_messaging_policy_id = $${paramIndex}`);
        params.push(data.default_messaging_policy_id || null);
        paramIndex++;
      }
      
      if (data.status !== undefined) {
        // Validate status transition
        if (current.status === 'locked' && data.status !== 'locked') {
          throw new Error('Cannot unlock item type with items');
        }
        updates.push(`status = $${paramIndex}`);
        params.push(data.status);
        paramIndex++;
      }
      
      updates.push(`updated_by_user_id = $${paramIndex}`);
      params.push(userId);
      paramIndex++;
      
      params.push(id);
      
      // FIXED: Proper parameterized query
      const updateQuery = `
        UPDATE item_types
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;
      
      const updateResult = await db.query(updateQuery, params);
      
      const updated = updateResult.rows[0];
      
      // Audit log
      await db.query(`
        INSERT INTO item_type_audit_logs (
          item_type_id, action, user_id, before_state, after_state
        ) VALUES ($1, $2, $3, $4, $5)
      `, [
        id,
        'update',
        userId,
        JSON.stringify(current),
        JSON.stringify(updated)
      ]);
      
      // Get counts for response
      const countsResult = await db.query(`
        SELECT 
          COUNT(DISTINCT itp.parameter_id) as parameters_count,
          COUNT(DISTINCT i.id) as items_count
        FROM item_types it
        LEFT JOIN item_type_parameters itp ON it.id = itp.item_type_id
        LEFT JOIN items i ON it.id = i.item_type_id
        WHERE it.id = $1
        GROUP BY it.id
      `, [id]);
      
      const counts = countsResult.rows[0] || { parameters_count: '0', items_count: '0' };
      
      return {
        ...updated,
        vendor_name: current.vendor_name,
        vendor_code: current.vendor_code,
        parameters_count: parseInt(counts.parameters_count || '0'),
        items_count: parseInt(counts.items_count || '0')
      };
      
    } catch (error) {
      throw error;
    }
  }

  // ========== DELETE ITEM TYPE ==========
  async deleteItemType(id: string, permanent: boolean = false): Promise<void> {
    try {
      // Check dependencies
      const dependencies = await this.checkDependencies(id);
      
      if (dependencies.has_dependencies) {
        throw new Error(ItemTypeError.HAS_ITEMS);
      }
      
      if (permanent) {
        // Hard delete
        await db.query('DELETE FROM item_types WHERE id = $1', [id]);
      } else {
        // Soft delete
        await db.query(
          'UPDATE item_types SET deleted_at = NOW(), status = $1 WHERE id = $2',
          ['inactive', id]
        );
      }
    } catch (error) {
      throw error;
    }
  }

  // ========== DEACTIVATE ==========
  async deactivateItemType(id: string, userId: string): Promise<ItemTypeWithCounts> {
    return this.updateItemType(id, { status: 'inactive' }, userId);
  }

  // ========== ACTIVATE ==========
  async activateItemType(id: string, userId: string): Promise<ItemTypeWithCounts> {
    return this.updateItemType(id, { status: 'active' }, userId);
  }

  // ========== CHECK DEPENDENCIES ==========
  async checkDependencies(id: string): Promise<ItemTypeDependencies> {
    const result = await db.query(`
      SELECT 
        COUNT(DISTINCT i.id) as items_count
      FROM item_types it
      LEFT JOIN items i ON it.id = i.item_type_id
      WHERE it.id = $1
      GROUP BY it.id
    `, [id]);
    
    const itemsCount = parseInt(result.rows[0]?.items_count || '0');
    const hasDependencies = itemsCount > 0;
    
    return {
      has_dependencies: hasDependencies,
      details: {
        items_count: itemsCount,
        devices_count: 0
      },
      can_delete: !hasDependencies,
      must_deactivate: hasDependencies
    };
  }

  // ========== GET STATISTICS ==========
  async getItemTypeStats(): Promise<ItemTypeStats> {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
        SUM(CASE WHEN status = 'locked' THEN 1 ELSE 0 END) as locked
      FROM item_types
      WHERE deleted_at IS NULL
    `);
    
    const byVendorResult = await db.query(`
      SELECT 
        v.id as vendor_id,
        v.name as vendor_name,
        COUNT(it.id) as count
      FROM vendors v
      LEFT JOIN item_types it ON v.id = it.vendor_id AND it.deleted_at IS NULL
      GROUP BY v.id, v.name
      HAVING COUNT(it.id) > 0
      ORDER BY count DESC
      LIMIT 10
    `);
    
    const stats = result.rows[0] || { total: '0', active: '0', inactive: '0', locked: '0' };
    
    return {
      total: parseInt(stats.total),
      by_status: {
        active: parseInt(stats.active),
        inactive: parseInt(stats.inactive),
        locked: parseInt(stats.locked)
      },
      by_vendor: byVendorResult.rows
    };
  }

  // ========== LINK PARAMETERS ==========
  async linkParameters(itemTypeId: string, parameters: Array<{
    parameter_id: string;
    is_required?: boolean;
    default_value?: any;
    display_order?: number;
  }>, userId: string): Promise<void> {
    try {
      // Check if item type is locked
      const itemTypeResult = await db.query(
        'SELECT status FROM item_types WHERE id = $1 AND deleted_at IS NULL',
        [itemTypeId]
      );
      
      if (itemTypeResult.rows.length === 0) {
        throw new Error(ItemTypeError.NOT_FOUND);
      }
      
      if (itemTypeResult.rows[0].status === 'locked') {
        throw new Error(ItemTypeError.LOCKED);
      }
      
      // Link each parameter
      for (const param of parameters) {
        // Check if parameter exists
        const paramResult = await db.query(
          'SELECT id FROM parameters WHERE id = $1 AND deleted_at IS NULL AND status = $2',
          [param.parameter_id, 'active']
        );
        
        if (paramResult.rows.length === 0) {
          throw new Error(`${ItemTypeError.PARAMETER_NOT_FOUND}: ${param.parameter_id}`);
        }
        
        // Insert or update link
        await db.query(`
          INSERT INTO item_type_parameters (
            item_type_id, parameter_id, is_required, default_value, display_order, linked_by_user_id
          ) VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (item_type_id, parameter_id) 
          DO UPDATE SET 
            is_required = EXCLUDED.is_required,
            default_value = EXCLUDED.default_value,
            display_order = EXCLUDED.display_order
        `, [
          itemTypeId,
          param.parameter_id,
          param.is_required || false,
          param.default_value ? JSON.stringify(param.default_value) : null,
          param.display_order || 0,
          userId
        ]);
        
        // Audit log
        await db.query(`
          INSERT INTO item_type_audit_logs (
            item_type_id, action, user_id, parameter_id
          ) VALUES ($1, $2, $3, $4)
        `, [itemTypeId, 'link_parameter', userId, param.parameter_id]);
      }
    } catch (error) {
      throw error;
    }
  }

  // ========== UNLINK PARAMETER ==========
  async unlinkParameter(itemTypeId: string, parameterId: string, userId: string): Promise<void> {
    try {
      // Check if item type is locked
      const itemTypeResult = await db.query(
        'SELECT status FROM item_types WHERE id = $1 AND deleted_at IS NULL',
        [itemTypeId]
      );
      
      if (itemTypeResult.rows.length === 0) {
        throw new Error(ItemTypeError.NOT_FOUND);
      }
      
      if (itemTypeResult.rows[0].status === 'locked') {
        throw new Error(ItemTypeError.LOCKED);
      }
      
      // Delete link
      await db.query(
        'DELETE FROM item_type_parameters WHERE item_type_id = $1 AND parameter_id = $2',
        [itemTypeId, parameterId]
      );
      
      // Audit log
      await db.query(`
        INSERT INTO item_type_audit_logs (
          item_type_id, action, user_id, parameter_id
        ) VALUES ($1, $2, $3, $4)
      `, [itemTypeId, 'unlink_parameter', userId, parameterId]);
    } catch (error) {
      throw error;
    }
  }
}

export default new ItemTypeService();