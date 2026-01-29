// src/services/space.service.ts
// Business logic for space management

import db from '../config/database';
import {
  Space,
  CreateSpaceData,
  UpdateSpaceData,
  SpaceQuery,
  SpaceStats,
  SpaceDependencies,
  SpaceWithRooms,
  PaginatedSpaces,
  SpaceStatus,
  SpaceError,
  SpaceErrorCodes,
  validateCreateSpaceData,
  validateUpdateSpaceData,
  sanitizeSpaceName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} from '../models/Space.model';

export class SpaceService {
  // ============================================
  // CREATE
  // ============================================
  async createSpace(spaceData: CreateSpaceData): Promise<Space> {
    const validation = validateCreateSpaceData(spaceData);
    if (!validation.valid) {
      throw new SpaceError(
        validation.errors.join(', '),
        SpaceErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    const name = sanitizeSpaceName(spaceData.name);

    try {
      // Generate code
      const codeResult = await db.query('SELECT generate_space_code() as code');
      const code = codeResult.rows[0].code;

      // Check if project exists
      const projectCheck = await db.query(
        'SELECT id FROM projects WHERE id = $1 AND deleted_at IS NULL',
        [spaceData.project_id]
      );

      if (projectCheck.rows.length === 0) {
        throw new SpaceError(
          'Project not found',
          SpaceErrorCodes.PROJECT_NOT_FOUND,
          404
        );
      }

      // Check for duplicate name within project
      const duplicateCheck = await db.query(
        `SELECT id FROM spaces 
         WHERE project_id = $1 AND LOWER(name) = LOWER($2) AND deleted_at IS NULL`,
        [spaceData.project_id, name]
      );

      if (duplicateCheck.rows.length > 0) {
        throw new SpaceError(
          'A space with this name already exists in this project',
          SpaceErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      const result = await db.query(
        `INSERT INTO spaces (
          name, code, project_id, description, floor_level, area_sqm,
          status, tags, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          name,
          code,
          spaceData.project_id,
          spaceData.description || null,
          spaceData.floor_level || null,
          spaceData.area_sqm || null,
          spaceData.status || 'active',
          spaceData.tags || [],
          JSON.stringify(spaceData.metadata || {}),
        ]
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof SpaceError) throw error;
      
      if (error.code === '23505') {
        throw new SpaceError(
          'Duplicate space name in project',
          SpaceErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      if (error.code === '23503') {
        throw new SpaceError(
          'Invalid project reference',
          SpaceErrorCodes.FOREIGN_KEY_VIOLATION,
          400
        );
      }

      throw new SpaceError(
        'Failed to create space',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // READ
  // ============================================
  async getAllSpaces(query: SpaceQuery): Promise<PaginatedSpaces> {
    const page = Math.max(1, query.page || DEFAULT_PAGE);
    const limit = Math.min(query.limit || DEFAULT_LIMIT, MAX_LIMIT);
    const offset = (page - 1) * limit;
    const sortBy = query.sortBy || 'created_at';
    const sortOrder = query.sortOrder || 'desc';

    try {
      let whereConditions: string[] = ['deleted_at IS NULL'];
      let queryParams: any[] = [];
      let paramIndex = 1;

      if (query.project_id) {
        whereConditions.push(`project_id = $${paramIndex}`);
        queryParams.push(query.project_id);
        paramIndex++;
      }

      if (query.status) {
        whereConditions.push(`status = $${paramIndex}`);
        queryParams.push(query.status);
        paramIndex++;
      }

      if (query.floor_level) {
        whereConditions.push(`floor_level = $${paramIndex}`);
        queryParams.push(query.floor_level);
        paramIndex++;
      }

      if (query.tags && query.tags.length > 0) {
        whereConditions.push(`tags && $${paramIndex}`);
        queryParams.push(query.tags);
        paramIndex++;
      }

      if (query.search) {
        whereConditions.push(`(
          name ILIKE $${paramIndex} OR 
          description ILIKE $${paramIndex} OR
          code ILIKE $${paramIndex}
        )`);
        queryParams.push(`%${query.search}%`);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 
        ? `WHERE ${whereConditions.join(' AND ')}` 
        : '';

      const countResult = await db.query(
        `SELECT COUNT(*) as total FROM spaces_with_counts ${whereClause}`,
        queryParams
      );
      const total = parseInt(countResult.rows[0].total);

      const result = await db.query(
        `SELECT * FROM spaces_with_counts 
         ${whereClause}
         ORDER BY ${sortBy} ${sortOrder}
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...queryParams, limit, offset]
      );

      const totalPages = Math.ceil(total / limit);

      return {
        spaces: result.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        },
      };
    } catch (error) {
      throw new SpaceError(
        'Failed to fetch spaces',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getSpaceById(id: string): Promise<Space> {
    try {
      const result = await db.query(
        `SELECT s.*,
          p.name as project_name,
          p.code as project_code,
          p.status as project_status,
          (SELECT COUNT(*)::INTEGER FROM rooms WHERE space_id = s.id AND deleted_at IS NULL) as room_count
        FROM spaces s
        INNER JOIN projects p ON s.project_id = p.id
        WHERE s.id = $1 AND s.deleted_at IS NULL`,
        [id]
      );

      if (result.rows.length === 0) {
        throw new SpaceError('Space not found', SpaceErrorCodes.NOT_FOUND, 404);
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof SpaceError) throw error;
      throw new SpaceError(
        'Failed to fetch space',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getSpacesByProject(projectId: string): Promise<Space[]> {
    try {
      const result = await db.query(
        'SELECT * FROM spaces_with_counts WHERE project_id = $1 ORDER BY name',
        [projectId]
      );
      return result.rows;
    } catch (error) {
      throw new SpaceError(
        'Failed to fetch spaces',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // UPDATE
  // ============================================
  async updateSpace(id: string, updateData: UpdateSpaceData): Promise<Space> {
    const validation = validateUpdateSpaceData(updateData);
    if (!validation.valid) {
      throw new SpaceError(
        validation.errors.join(', '),
        SpaceErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    try {
      await this.getSpaceById(id);

      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updateData.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        values.push(sanitizeSpaceName(updateData.name));
        paramIndex++;
      }

      if (updateData.project_id !== undefined) {
        const projectCheck = await db.query(
          'SELECT id FROM projects WHERE id = $1 AND deleted_at IS NULL',
          [updateData.project_id]
        );
        if (projectCheck.rows.length === 0) {
          throw new SpaceError(
            'Project not found',
            SpaceErrorCodes.PROJECT_NOT_FOUND,
            404
          );
        }
        updates.push(`project_id = $${paramIndex}`);
        values.push(updateData.project_id);
        paramIndex++;
      }

      if (updateData.description !== undefined) {
        updates.push(`description = $${paramIndex}`);
        values.push(updateData.description);
        paramIndex++;
      }

      if (updateData.floor_level !== undefined) {
        updates.push(`floor_level = $${paramIndex}`);
        values.push(updateData.floor_level);
        paramIndex++;
      }

      if (updateData.area_sqm !== undefined) {
        updates.push(`area_sqm = $${paramIndex}`);
        values.push(updateData.area_sqm);
        paramIndex++;
      }

      if (updateData.status !== undefined) {
        updates.push(`status = $${paramIndex}`);
        values.push(updateData.status);
        paramIndex++;
      }

      if (updateData.tags !== undefined) {
        updates.push(`tags = $${paramIndex}`);
        values.push(updateData.tags);
        paramIndex++;
      }

      if (updateData.metadata !== undefined) {
        updates.push(`metadata = $${paramIndex}`);
        values.push(JSON.stringify(updateData.metadata));
        paramIndex++;
      }

      if (updates.length === 0) {
        return await this.getSpaceById(id);
      }

      values.push(id);
      const result = await db.query(
        `UPDATE spaces SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof SpaceError) throw error;

      if (error.code === '23505') {
        throw new SpaceError(
          'A space with this name already exists in this project',
          SpaceErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      throw new SpaceError(
        'Failed to update space',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // DELETE
  // ============================================
  async deleteSpace(id: string, permanent: boolean = false): Promise<void> {
    try {
      await this.getSpaceById(id);

      const dependencies = await this.checkDependencies(id);
      if (dependencies.hasDependencies) {
        throw new SpaceError(
          `Cannot delete space: has ${dependencies.rooms} room(s)`,
          SpaceErrorCodes.HAS_DEPENDENCIES,
          409
        );
      }

      if (permanent) {
        await db.query('DELETE FROM spaces WHERE id = $1', [id]);
      } else {
        await db.query(
          'UPDATE spaces SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
          [id]
        );
      }
    } catch (error: any) {
      if (error instanceof SpaceError) throw error;
      throw new SpaceError(
        'Failed to delete space',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATUS MANAGEMENT
  // ============================================
  async changeStatus(id: string, status: SpaceStatus): Promise<Space> {
    return await this.updateSpace(id, { status });
  }

  // ============================================
  // RELATIONSHIPS
  // ============================================
  async getSpaceRooms(id: string): Promise<any[]> {
    try {
      const result = await db.query(
        'SELECT * FROM rooms WHERE space_id = $1 AND deleted_at IS NULL ORDER BY name',
        [id]
      );
      return result.rows;
    } catch (error) {
      throw new SpaceError(
        'Failed to fetch space rooms',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getSpaceWithRooms(id: string): Promise<SpaceWithRooms> {
    try {
      const space = await this.getSpaceById(id);
      const rooms = await this.getSpaceRooms(id);

      return {
        space,
        rooms: rooms.map(r => ({
          id: r.id,
          name: r.name,
          code: r.code,
          room_type: r.room_type,
          status: r.status,
        })),
      };
    } catch (error: any) {
      if (error instanceof SpaceError) throw error;
      throw new SpaceError(
        'Failed to fetch space with rooms',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATISTICS
  // ============================================
  async getStatistics(): Promise<SpaceStats> {
    try {
      const result = await db.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE status = 'active') as active,
          COUNT(*) FILTER (WHERE status = 'inactive') as inactive,
          COUNT(*) FILTER (WHERE status = 'maintenance') as maintenance,
          COUNT(*) FILTER (WHERE status = 'under_construction') as under_construction,
          SUM(COALESCE(area_sqm, 0)) as total_area
        FROM spaces WHERE deleted_at IS NULL
      `);

      const projectResult = await db.query(`
        SELECT p.name, COUNT(s.id) as count
        FROM projects p
        LEFT JOIN spaces s ON p.id = s.project_id AND s.deleted_at IS NULL
        WHERE p.deleted_at IS NULL
        GROUP BY p.name
      `);

      const floorResult = await db.query(`
        SELECT floor_level, COUNT(*) as count
        FROM spaces
        WHERE deleted_at IS NULL AND floor_level IS NOT NULL
        GROUP BY floor_level
      `);

      const roomCountResult = await db.query(`
        SELECT SUM(room_count)::INTEGER as total_rooms
        FROM spaces_with_counts
      `);

      const byProject: Record<string, number> = {};
      projectResult.rows.forEach((row: any) => {
        byProject[row.name] = parseInt(row.count);
      });

      const byFloorLevel: Record<string, number> = {};
      floorResult.rows.forEach((row: any) => {
        byFloorLevel[row.floor_level] = parseInt(row.count);
      });

      return {
        total: parseInt(result.rows[0].total),
        byStatus: {
          active: parseInt(result.rows[0].active),
          inactive: parseInt(result.rows[0].inactive),
          maintenance: parseInt(result.rows[0].maintenance),
          under_construction: parseInt(result.rows[0].under_construction),
        },
        byProject,
        byFloorLevel,
        totalRooms: roomCountResult.rows[0].total_rooms || 0,
        totalArea: parseFloat(result.rows[0].total_area) || 0,
      };
    } catch (error) {
      throw new SpaceError(
        'Failed to fetch statistics',
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async checkDependencies(id: string): Promise<SpaceDependencies> {
    try {
      const countResult = await db.query(
        'SELECT COUNT(*)::INTEGER as room_count FROM rooms WHERE space_id = $1 AND deleted_at IS NULL',
        [id]
      );

      const roomCount = parseInt(countResult.rows[0].room_count || '0', 10);

      return {
        hasDependencies: roomCount > 0,
        rooms: roomCount,
      };
    } catch (error: any) {
      console.error('Space checkDependencies error:', error);
      throw new SpaceError(
        `Failed to check dependencies: ${error.message}`,
        SpaceErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }
}

export default new SpaceService();