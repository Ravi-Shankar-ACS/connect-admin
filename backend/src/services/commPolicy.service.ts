// src/services/commPolicy.service.ts
// Business logic for communication policy management

import db from '../config/database';
import {
  CommPolicy,
  CreateCommPolicyData,
  UpdateCommPolicyData,
  LinkItemTypeData,
  CommPolicyQuery,
  CommPolicyStats,
  CommPolicyDependencies,
  PaginatedCommPolicies,
  isValidProtocol,
  isValidAuthMode,
  isValidPolicyStatus,
  isValidCentricType,
  isValidPolicyName,
  isValidGroupName,
  isValidMessageStructure,
  generateGroupName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  DEFAULT_CONNECTION_CONSTRAINTS,
  CommPolicyError
} from '../models/CommPolicy.model';

export class CommPolicyService {
  // ============================================
  // CREATE OPERATION
  // ============================================

  async createPolicy(
    policyData: CreateCommPolicyData,
    userId?: string
  ): Promise<CommPolicy> {
    // 1. Validate required fields
    if (!policyData.name || !policyData.group_name || !policyData.protocol || !policyData.auth_mode) {
      throw new Error('Name, group_name, protocol, and auth_mode are required');
    }

    // 2. Validate name
    if (!isValidPolicyName(policyData.name)) {
      throw new Error(CommPolicyError.INVALID_NAME);
    }

    // 3. Validate group name
    let finalGroupName = policyData.group_name;
    if (!isValidGroupName(finalGroupName)) {
      finalGroupName = generateGroupName(policyData.name);
      if (!isValidGroupName(finalGroupName)) {
        throw new Error(CommPolicyError.INVALID_GROUP);
      }
    }

    // 4. Validate protocol and auth mode
    if (!isValidProtocol(policyData.protocol)) {
      throw new Error(CommPolicyError.INVALID_PROTOCOL);
    }
    if (!isValidAuthMode(policyData.auth_mode)) {
      throw new Error(CommPolicyError.INVALID_AUTH);
    }

    // 5. Validate centric type and related fields
    if (!isValidCentricType(policyData.centric_type)) {
      throw new Error(CommPolicyError.INVALID_CENTRIC);
    }

    if (policyData.centric_type === 'TOPIC') {
      if (!policyData.topic) {
        throw new Error(CommPolicyError.REQUIRED_TOPIC);
      }
      if (!policyData.message_structure) {
        throw new Error(CommPolicyError.REQUIRED_MESSAGE);
      }
      if (!isValidMessageStructure(policyData.message_structure)) {
        throw new Error(CommPolicyError.INVALID_STRUCTURE);
      }
      if (policyData.need_confirmation && policyData.confirmation_structure) {
        if (!isValidMessageStructure(policyData.confirmation_structure)) {
          throw new Error(CommPolicyError.INVALID_STRUCTURE);
        }
      }
    }

    if (policyData.centric_type === 'PAYLOAD') {
      if (!policyData.payload_topics || policyData.payload_topics.length === 0) {
        throw new Error(CommPolicyError.REQUIRED_PAYLOAD_TOPICS);
      }
      if (!policyData.payload_message_structure) {
        throw new Error(CommPolicyError.REQUIRED_MESSAGE);
      }
      if (!isValidMessageStructure(policyData.payload_message_structure)) {
        throw new Error(CommPolicyError.INVALID_STRUCTURE);
      }
    }

    // 6. Check for duplicate name
    const nameExists = await this.checkNameExists(policyData.name);
    if (nameExists) {
      throw new Error(CommPolicyError.NAME_EXISTS);
    }

    // 7. Check for duplicate group name
    const groupExists = await this.checkGroupExists(finalGroupName);
    if (groupExists) {
      throw new Error(CommPolicyError.GROUP_EXISTS);
    }

    // 8. Prepare connection constraints
    const constraints = policyData.connection_constraints || DEFAULT_CONNECTION_CONSTRAINTS;

    // 9. Insert into database
    const query = `
      INSERT INTO communication_policies (
        name, description, icon, image_url, group_name,
        protocol, auth_mode, firmware_controlled,
        centric_type, topic, message_structure,
        need_confirmation, confirmation_structure,
        payload_topics, payload_message_structure,
        payload_confirmation_structure,
        connection_constraints, status, created_by_user_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *
    `;

    const values = [
      policyData.name.trim(),
      policyData.description || null,
      policyData.icon || 'radio',
      policyData.image_url || null,
      finalGroupName,
      policyData.protocol,
      policyData.auth_mode,
      policyData.firmware_controlled || false,
      policyData.centric_type,
      policyData.topic || null,
      policyData.message_structure || null,
      policyData.need_confirmation || false,
      policyData.confirmation_structure || null,
      policyData.payload_topics || null,
      policyData.payload_message_structure || null,
      policyData.payload_confirmation_structure || null,
      JSON.stringify(constraints),
      policyData.status || 'Draft',
      userId || null
    ];

    const result = await db.query(query, values);
    const policy = result.rows[0];

    // 10. Log audit
    await this.logAudit({
      comm_policy_id: policy.id,
      action: 'create',
      user_id: userId,
      after_state: policy
    });

    // 11. Return enriched policy
    return this.enrichPolicy(policy);
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  async getAllPolicies(options: CommPolicyQuery = {}): Promise<PaginatedCommPolicies> {
    const {
      page = DEFAULT_PAGE,
      limit = DEFAULT_LIMIT,
      status,
      protocol,
      centric_type,
      search,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = options;

    // Validate and constrain limit
    const validLimit = Math.min(Math.max(1, limit), MAX_LIMIT);
    const offset = (page - 1) * validLimit;

    // Build WHERE clause
    const conditions = ['p.deleted_at IS NULL'];
    const params: any[] = [];

    if (status && isValidPolicyStatus(status)) {
      conditions.push(`p.status = $${params.length + 1}`);
      params.push(status);
    }

    if (protocol && isValidProtocol(protocol)) {
      conditions.push(`p.protocol = $${params.length + 1}`);
      params.push(protocol);
    }

    if (centric_type && isValidCentricType(centric_type)) {
      conditions.push(`p.centric_type = $${params.length + 1}`);
      params.push(centric_type);
    }

    if (search) {
      conditions.push(`(
        p.name ILIKE $${params.length + 1} OR
        p.description ILIKE $${params.length + 1} OR
        p.group_name ILIKE $${params.length + 1}
      )`);
      params.push(`%${search}%`);
    }

    // Count total
    const countQuery = `
      SELECT COUNT(*)
      FROM communication_policies p
      WHERE ${conditions.join(' AND ')}
    `;
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Validate sortBy
    const validSortColumns = ['name', 'created_at', 'updated_at', 'status', 'protocol', 'group_name'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

    // Get paginated results with linked item types count
    const query = `
      SELECT p.*,
        COUNT(DISTINCT itcp.item_type_id) as linked_item_types
      FROM communication_policies p
      LEFT JOIN item_type_comm_policies itcp ON p.id = itcp.comm_policy_id
      WHERE ${conditions.join(' AND ')}
      GROUP BY p.id
      ORDER BY p.${safeSortBy} ${safeSortOrder}
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `;

    const result = await db.query(query, [...params, validLimit, offset]);

    return {
      policies: result.rows.map((row: any) => this.enrichPolicy(row)),
      pagination: {
        page,
        limit: validLimit,
        total,
        totalPages: Math.ceil(total / validLimit),
        hasNext: page < Math.ceil(total / validLimit),
        hasPrevious: page > 1
      }
    };
  }

  async getPolicyById(id: string): Promise<CommPolicy | null> {
    const query = `
      SELECT p.*,
        COUNT(DISTINCT itcp.item_type_id) as linked_item_types
      FROM communication_policies p
      LEFT JOIN item_type_comm_policies itcp ON p.id = itcp.comm_policy_id
      WHERE p.id = $1 AND p.deleted_at IS NULL
      GROUP BY p.id
    `;

    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.enrichPolicy(result.rows[0]);
  }

  // ============================================
  // UPDATE OPERATION
  // ============================================

  async updatePolicy(
    id: string,
    updateData: UpdateCommPolicyData,
    userId?: string
  ): Promise<CommPolicy> {
    // 1. Get existing policy
    const existing = await this.getPolicyById(id);
    if (!existing) {
      throw new Error(CommPolicyError.NOT_FOUND);
    }

    // 2. Check immutability rules
    const hasLinkedItems = existing.linked_item_types && existing.linked_item_types > 0;
    const isActiveOrDeprecated = existing.status === 'Active' || existing.status === 'Deprecated';

    // Protocol, auth_mode, and group_name are immutable once active or linked
    if (hasLinkedItems || isActiveOrDeprecated) {
      // These fields cannot be changed
      if (updateData.name && updateData.name !== existing.name) {
        // Name can be changed but with caution
      }
    }

    // 3. Validate name if provided
    if (updateData.name !== undefined) {
      if (!isValidPolicyName(updateData.name)) {
        throw new Error(CommPolicyError.INVALID_NAME);
      }
      // Check for duplicate name (excluding current policy)
      const nameQuery = `
        SELECT id FROM communication_policies
        WHERE name = $1 AND id != $2 AND deleted_at IS NULL
      `;
      const nameResult = await db.query(nameQuery, [updateData.name.trim(), id]);
      if (nameResult.rows.length > 0) {
        throw new Error(CommPolicyError.NAME_EXISTS);
      }
    }

    // 4. Validate message structures if provided
    if (updateData.message_structure && !isValidMessageStructure(updateData.message_structure)) {
      throw new Error(CommPolicyError.INVALID_STRUCTURE);
    }
    if (updateData.confirmation_structure && !isValidMessageStructure(updateData.confirmation_structure)) {
      throw new Error(CommPolicyError.INVALID_STRUCTURE);
    }

    // 5. Build dynamic update query
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updateData.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(updateData.name.trim());
    }
    if (updateData.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(updateData.description);
    }
    if (updateData.icon !== undefined) {
      fields.push(`icon = $${paramCount++}`);
      values.push(updateData.icon);
    }
    if (updateData.image_url !== undefined) {
      fields.push(`image_url = $${paramCount++}`);
      values.push(updateData.image_url);
    }
    if (updateData.message_structure !== undefined) {
      fields.push(`message_structure = $${paramCount++}`);
      values.push(updateData.message_structure);
    }
    if (updateData.confirmation_structure !== undefined) {
      fields.push(`confirmation_structure = $${paramCount++}`);
      values.push(updateData.confirmation_structure);
    }
    if (updateData.payload_message_structure !== undefined) {
      fields.push(`payload_message_structure = $${paramCount++}`);
      values.push(updateData.payload_message_structure);
    }
    if (updateData.payload_confirmation_structure !== undefined) {
      fields.push(`payload_confirmation_structure = $${paramCount++}`);
      values.push(updateData.payload_confirmation_structure);
    }
    if (updateData.connection_constraints !== undefined) {
      fields.push(`connection_constraints = $${paramCount++}`);
      values.push(JSON.stringify(updateData.connection_constraints));
    }
    if (updateData.status !== undefined && isValidPolicyStatus(updateData.status)) {
      fields.push(`status = $${paramCount++}`);
      values.push(updateData.status);
    }

    if (fields.length === 0) {
      return existing; // No changes
    }

    // Add updated_by and version increment
    fields.push(`updated_by_user_id = $${paramCount++}`);
    values.push(userId);
    fields.push(`version = version + 1`);

    values.push(id);

    const query = `
      UPDATE communication_policies
      SET ${fields.join(', ')}
      WHERE id = $${paramCount} AND deleted_at IS NULL
      RETURNING *
    `;

    // 6. Execute update
    const result = await db.query(query, values);
    const updated = result.rows[0];

    // 7. Log audit
    await this.logAudit({
      comm_policy_id: id,
      action: 'update',
      user_id: userId,
      before_state: existing,
      after_state: updated,
      changed_fields: fields.map(f => f.split(' = ')[0])
    });

    // 8. Return enriched policy
    return this.enrichPolicy(updated);
  }

  // ============================================
  // DELETE OPERATION
  // ============================================

  async deletePolicy(id: string, permanent: boolean = false, userId?: string): Promise<void> {
    // 1. Get existing policy
    const existing = await this.getPolicyById(id);
    if (!existing) {
      throw new Error(CommPolicyError.NOT_FOUND);
    }

    // 2. Check dependencies
    if (existing.linked_item_types && existing.linked_item_types > 0) {
      throw new Error(CommPolicyError.HAS_DEPENDENCIES);
    }

    // 3. Perform delete
    if (permanent) {
      // Permanent delete
      const query = `DELETE FROM communication_policies WHERE id = $1`;
      await db.query(query, [id]);
    } else {
      // Soft delete
      const query = `
        UPDATE communication_policies
        SET deleted_at = NOW(), updated_by_user_id = $2
        WHERE id = $1
      `;
      await db.query(query, [id, userId]);
    }

    // 4. Log audit
    await this.logAudit({
      comm_policy_id: id,
      action: 'delete',
      user_id: userId,
      before_state: existing
    });
  }

  // ============================================
  // STATUS OPERATIONS
  // ============================================

  async activatePolicy(id: string, userId?: string): Promise<CommPolicy> {
    return this.updatePolicy(id, { status: 'Active' }, userId);
  }

  async deactivatePolicy(id: string, userId?: string): Promise<CommPolicy> {
    return this.updatePolicy(id, { status: 'Draft' }, userId);
  }

  async deprecatePolicy(id: string, userId?: string): Promise<CommPolicy> {
    return this.updatePolicy(id, { status: 'Deprecated' }, userId);
  }

  // ============================================
  // STATISTICS
  // ============================================

  async getStats(): Promise<CommPolicyStats> {
    const query = `
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'Active') as active,
        COUNT(*) FILTER (WHERE status = 'Draft') as draft,
        COUNT(*) FILTER (WHERE status = 'Deprecated') as deprecated,
        COUNT(*) FILTER (WHERE protocol = 'MQTT') as mqtt_count,
        COUNT(*) FILTER (WHERE protocol = 'HTTP') as http_count,
        COUNT(*) FILTER (WHERE protocol = 'WebSocket') as websocket_count,
        COUNT(*) FILTER (WHERE protocol = 'TCP') as tcp_count,
        COUNT(*) FILTER (WHERE centric_type = 'TOPIC') as topic_centric,
        COUNT(*) FILTER (WHERE centric_type = 'PAYLOAD') as payload_centric
      FROM communication_policies
      WHERE deleted_at IS NULL
    `;

    const result = await db.query(query);
    const row = result.rows[0];

    return {
      total: parseInt(row.total),
      active: parseInt(row.active),
      draft: parseInt(row.draft),
      deprecated: parseInt(row.deprecated),
      byProtocol: {
        MQTT: parseInt(row.mqtt_count),
        HTTP: parseInt(row.http_count),
        WebSocket: parseInt(row.websocket_count),
        TCP: parseInt(row.tcp_count)
      },
      byCentricType: {
        TOPIC: parseInt(row.topic_centric),
        PAYLOAD: parseInt(row.payload_centric)
      }
    };
  }

  // ============================================
  // DEPENDENCIES
  // ============================================

  async checkDependencies(id: string): Promise<CommPolicyDependencies> {
    const query = `
      SELECT COUNT(DISTINCT item_type_id) as linked_count
      FROM item_type_comm_policies
      WHERE comm_policy_id = $1
    `;

    const result = await db.query(query, [id]);
    const linkedCount = parseInt(result.rows[0].linked_count);

    const reasons: string[] = [];
    if (linkedCount > 0) {
      reasons.push(`${linkedCount} item type(s) using this policy`);
    }

    return {
      can_delete: linkedCount === 0,
      linked_item_types: linkedCount,
      reasons
    };
  }

  // ============================================
  // ITEM TYPE LINKING
  // ============================================

  async linkToItemType(
    policyId: string,
    linkData: LinkItemTypeData,
    userId?: string
  ): Promise<boolean> {
    // 1. Validate policy exists and is active
    const policy = await this.getPolicyById(policyId);
    if (!policy || policy.status !== 'Active') {
      throw new Error('Policy not found or not active');
    }

    // 2. Check if already linked
    const existingLink = await db.query(
      `SELECT * FROM item_type_comm_policies
       WHERE comm_policy_id = $1 AND item_type_id = $2`,
      [policyId, linkData.item_type_id]
    );

    if (existingLink.rows.length > 0) {
      throw new Error(CommPolicyError.ALREADY_LINKED);
    }

    // 3. Create link
    await db.query(
      `INSERT INTO item_type_comm_policies (
        comm_policy_id, item_type_id, is_default,
        override_constraints, linked_by_user_id
      ) VALUES ($1, $2, $3, $4, $5)`,
      [
        policyId,
        linkData.item_type_id,
        linkData.is_default || false,
        linkData.override_constraints ? JSON.stringify(linkData.override_constraints) : null,
        userId
      ]
    );

    // 4. Log audit
    await this.logAudit({
      comm_policy_id: policyId,
      action: 'link_item_type',
      user_id: userId,
      item_type_id: linkData.item_type_id,
      after_state: linkData
    });

    return true;
  }

  async unlinkFromItemType(
    policyId: string,
    itemTypeId: string,
    userId?: string
  ): Promise<boolean> {
    // 1. Check if link exists
    const existingLink = await db.query(
      `SELECT * FROM item_type_comm_policies
       WHERE comm_policy_id = $1 AND item_type_id = $2`,
      [policyId, itemTypeId]
    );

    if (existingLink.rows.length === 0) {
      throw new Error(CommPolicyError.LINK_NOT_FOUND);
    }

    // 2. Remove link
    await db.query(
      `DELETE FROM item_type_comm_policies
       WHERE comm_policy_id = $1 AND item_type_id = $2`,
      [policyId, itemTypeId]
    );

    // 3. Log audit
    await this.logAudit({
      comm_policy_id: policyId,
      action: 'unlink_item_type',
      user_id: userId,
      item_type_id: itemTypeId
    });

    return true;
  }

  async getLinkedItemTypes(policyId: string): Promise<any[]> {
    const query = `
      SELECT 
        itcp.item_type_id,
        itcp.is_default,
        itcp.override_constraints,
        itcp.linked_at
      FROM item_type_comm_policies itcp
      WHERE itcp.comm_policy_id = $1
      ORDER BY itcp.linked_at DESC
    `;

    const result = await db.query(query, [policyId]);
    return result.rows;
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private async checkNameExists(name: string): Promise<boolean> {
    const query = `
      SELECT id FROM communication_policies
      WHERE name = $1 AND deleted_at IS NULL
    `;
    const result = await db.query(query, [name.trim()]);
    return result.rows.length > 0;
  }

  private async checkGroupExists(groupName: string): Promise<boolean> {
    const query = `
      SELECT id FROM communication_policies
      WHERE group_name = $1 AND deleted_at IS NULL
    `;
    const result = await db.query(query, [groupName]);
    return result.rows.length > 0;
  }

  private enrichPolicy(row: any): CommPolicy {
    // Parse JSON fields
    if (row.connection_constraints && typeof row.connection_constraints === 'string') {
      try {
        row.connection_constraints = JSON.parse(row.connection_constraints);
      } catch {
        row.connection_constraints = DEFAULT_CONNECTION_CONSTRAINTS;
      }
    }

    // Ensure linked_item_types is a number
    if (row.linked_item_types !== undefined) {
      row.linked_item_types = parseInt(row.linked_item_types) || 0;
    }

    // Convert dates
    if (row.created_at) row.created_at = new Date(row.created_at);
    if (row.updated_at) row.updated_at = new Date(row.updated_at);
    if (row.deleted_at) row.deleted_at = new Date(row.deleted_at);

    return row as CommPolicy;
  }

  private async logAudit(data: {
    comm_policy_id: string;
    action: string;
    user_id?: string;
    before_state?: any;
    after_state?: any;
    changed_fields?: string[];
    item_type_id?: string;
  }): Promise<void> {
    try {
      const query = `
        INSERT INTO comm_policy_audit_logs (
          comm_policy_id, action, user_id, user_email,
          before_state, after_state, changed_fields,
          item_type_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `;

      // Get user email if user_id provided
      let userEmail = null;
      if (data.user_id) {
        const userQuery = `SELECT email FROM users WHERE id = $1`;
        const userResult = await db.query(userQuery, [data.user_id]);
        userEmail = userResult.rows[0]?.email || null;
      }

      const values = [
        data.comm_policy_id,
        data.action,
        data.user_id,
        userEmail,
        data.before_state ? JSON.stringify(data.before_state) : null,
        data.after_state ? JSON.stringify(data.after_state) : null,
        data.changed_fields,
        data.item_type_id
      ];

      await db.query(query, values);
    } catch (error) {
      console.error('Failed to log audit:', error);
    }
  }
}

// Export singleton instance
export default new CommPolicyService();