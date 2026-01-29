// src/services/room.service.ts
// Business logic for room management

import db from '../config/database';
import {
  Room,
  CreateRoomData,
  UpdateRoomData,
  RoomQuery,
  RoomStats,
  RoomDependencies,
  RoomHierarchy,
  PaginatedRooms,
  RoomStatus,
  RoomError,
  RoomErrorCodes,
  validateCreateRoomData,
  validateUpdateRoomData,
  sanitizeRoomName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} from '../models/Room.model';

export class RoomService {
  // ============================================
  // CREATE
  // ============================================
  async createRoom(roomData: CreateRoomData): Promise<Room> {
    const validation = validateCreateRoomData(roomData);
    if (!validation.valid) {
      throw new RoomError(
        validation.errors.join(', '),
        RoomErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    const name = sanitizeRoomName(roomData.name);

    try {
      // Generate code
      const codeResult = await db.query('SELECT generate_room_code() as code');
      const code = codeResult.rows[0].code;

      // Check if space exists
      const spaceCheck = await db.query(
        'SELECT id FROM spaces WHERE id = $1 AND deleted_at IS NULL',
        [roomData.space_id]
      );

      if (spaceCheck.rows.length === 0) {
        throw new RoomError(
          'Space not found',
          RoomErrorCodes.SPACE_NOT_FOUND,
          404
        );
      }

      // Check for duplicate name within space
      const duplicateCheck = await db.query(
        `SELECT id FROM rooms 
         WHERE space_id = $1 AND LOWER(name) = LOWER($2) AND deleted_at IS NULL`,
        [roomData.space_id, name]
      );

      if (duplicateCheck.rows.length > 0) {
        throw new RoomError(
          'A room with this name already exists in this space',
          RoomErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      const result = await db.query(
        `INSERT INTO rooms (
          name, code, space_id, room_type, description, capacity, area_sqm,
          status, device_count, tags, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          name,
          code,
          roomData.space_id,
          roomData.room_type || null,
          roomData.description || null,
          roomData.capacity || null,
          roomData.area_sqm || null,
          roomData.status || 'active',
          0, // device_count starts at 0
          roomData.tags || [],
          JSON.stringify(roomData.metadata || {}),
        ]
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof RoomError) throw error;
      
      if (error.code === '23505') {
        throw new RoomError(
          'Duplicate room name in space',
          RoomErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      if (error.code === '23503') {
        throw new RoomError(
          'Invalid space reference',
          RoomErrorCodes.FOREIGN_KEY_VIOLATION,
          400
        );
      }

      throw new RoomError(
        'Failed to create room',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // READ
  // ============================================
  async getAllRooms(query: RoomQuery): Promise<PaginatedRooms> {
    const page = Math.max(1, query.page || DEFAULT_PAGE);
    const limit = Math.min(query.limit || DEFAULT_LIMIT, MAX_LIMIT);
    const offset = (page - 1) * limit;
    const sortBy = query.sortBy || 'created_at';
    const sortOrder = query.sortOrder || 'desc';

    try {
      let whereConditions: string[] = ['deleted_at IS NULL'];
      let queryParams: any[] = [];
      let paramIndex = 1;

      if (query.space_id) {
        whereConditions.push(`space_id = $${paramIndex}`);
        queryParams.push(query.space_id);
        paramIndex++;
      }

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

      if (query.room_type) {
        whereConditions.push(`room_type = $${paramIndex}`);
        queryParams.push(query.room_type);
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
        `SELECT COUNT(*) as total FROM rooms_with_hierarchy ${whereClause}`,
        queryParams
      );
      const total = parseInt(countResult.rows[0].total);

      const result = await db.query(
        `SELECT * FROM rooms_with_hierarchy 
         ${whereClause}
         ORDER BY ${sortBy} ${sortOrder}
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...queryParams, limit, offset]
      );

      const totalPages = Math.ceil(total / limit);

      return {
        rooms: result.rows,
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
      throw new RoomError(
        'Failed to fetch rooms',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getRoomById(id: string): Promise<Room> {
    try {
      const result = await db.query(
        'SELECT * FROM rooms_with_hierarchy WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );

      if (result.rows.length === 0) {
        throw new RoomError('Room not found', RoomErrorCodes.NOT_FOUND, 404);
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof RoomError) throw error;
      throw new RoomError(
        'Failed to fetch room',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getRoomsBySpace(spaceId: string): Promise<Room[]> {
    try {
      const result = await db.query(
        'SELECT * FROM rooms_with_hierarchy WHERE space_id = $1 ORDER BY name',
        [spaceId]
      );
      return result.rows;
    } catch (error) {
      throw new RoomError(
        'Failed to fetch rooms',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // UPDATE
  // ============================================
  async updateRoom(id: string, updateData: UpdateRoomData): Promise<Room> {
    const validation = validateUpdateRoomData(updateData);
    if (!validation.valid) {
      throw new RoomError(
        validation.errors.join(', '),
        RoomErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    try {
      await this.getRoomById(id);

      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updateData.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        values.push(sanitizeRoomName(updateData.name));
        paramIndex++;
      }

      if (updateData.space_id !== undefined) {
        const spaceCheck = await db.query(
          'SELECT id FROM spaces WHERE id = $1 AND deleted_at IS NULL',
          [updateData.space_id]
        );
        if (spaceCheck.rows.length === 0) {
          throw new RoomError(
            'Space not found',
            RoomErrorCodes.SPACE_NOT_FOUND,
            404
          );
        }
        updates.push(`space_id = $${paramIndex}`);
        values.push(updateData.space_id);
        paramIndex++;
      }

      if (updateData.room_type !== undefined) {
        updates.push(`room_type = $${paramIndex}`);
        values.push(updateData.room_type);
        paramIndex++;
      }

      if (updateData.description !== undefined) {
        updates.push(`description = $${paramIndex}`);
        values.push(updateData.description);
        paramIndex++;
      }

      if (updateData.capacity !== undefined) {
        updates.push(`capacity = $${paramIndex}`);
        values.push(updateData.capacity);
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
        return await this.getRoomById(id);
      }

      values.push(id);
      const result = await db.query(
        `UPDATE rooms SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof RoomError) throw error;

      if (error.code === '23505') {
        throw new RoomError(
          'A room with this name already exists in this space',
          RoomErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      throw new RoomError(
        'Failed to update room',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // DELETE
  // ============================================
  async deleteRoom(id: string, permanent: boolean = false): Promise<void> {
    try {
      await this.getRoomById(id);

      const dependencies = await this.checkDependencies(id);
      if (dependencies.hasDependencies) {
        throw new RoomError(
          `Cannot delete room: has ${dependencies.devices} device(s)`,
          RoomErrorCodes.HAS_DEPENDENCIES,
          409
        );
      }

      if (permanent) {
        await db.query('DELETE FROM rooms WHERE id = $1', [id]);
      } else {
        await db.query(
          'UPDATE rooms SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
          [id]
        );
      }
    } catch (error: any) {
      if (error instanceof RoomError) throw error;
      throw new RoomError(
        'Failed to delete room',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATUS MANAGEMENT
  // ============================================
  async changeStatus(id: string, status: RoomStatus): Promise<Room> {
    return await this.updateRoom(id, { status });
  }

  // ============================================
  // RELATIONSHIPS
  // ============================================
  async getRoomHierarchy(id: string): Promise<RoomHierarchy> {
    try {
      const room = await this.getRoomById(id);

      return {
        room,
        space: {
          id: room.space_id,
          name: room.space_name || '',
          code: room.space_code || '',
          floor_level: room.space_floor_level,
        },
        project: {
          id: room.project_id || '',
          name: room.project_name || '',
          code: room.project_code || '',
        },
      };
    } catch (error: any) {
      if (error instanceof RoomError) throw error;
      throw new RoomError(
        'Failed to fetch room hierarchy',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATISTICS
  // ============================================
  async getStatistics(): Promise<RoomStats> {
    try {
      const result = await db.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE status = 'active') as active,
          COUNT(*) FILTER (WHERE status = 'inactive') as inactive,
          COUNT(*) FILTER (WHERE status = 'maintenance') as maintenance,
          COUNT(*) FILTER (WHERE status = 'reserved') as reserved,
          SUM(COALESCE(capacity, 0)) as total_capacity,
          SUM(COALESCE(area_sqm, 0)) as total_area,
          SUM(device_count) as total_devices
        FROM rooms WHERE deleted_at IS NULL
      `);

      const typeResult = await db.query(`
        SELECT room_type, COUNT(*) as count
        FROM rooms
        WHERE deleted_at IS NULL AND room_type IS NOT NULL
        GROUP BY room_type
      `);

      const spaceResult = await db.query(`
        SELECT s.name, COUNT(r.id) as count
        FROM spaces s
        LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
        WHERE s.deleted_at IS NULL
        GROUP BY s.name
      `);

      const projectResult = await db.query(`
        SELECT p.name, COUNT(r.id) as count
        FROM projects p
        LEFT JOIN spaces s ON p.id = s.project_id AND s.deleted_at IS NULL
        LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
        WHERE p.deleted_at IS NULL
        GROUP BY p.name
      `);

      const byType: Record<string, number> = {};
      typeResult.rows.forEach((row: any) => {
        byType[row.room_type] = parseInt(row.count);
      });

      const bySpace: Record<string, number> = {};
      spaceResult.rows.forEach((row: any) => {
        bySpace[row.name] = parseInt(row.count);
      });

      const byProject: Record<string, number> = {};
      projectResult.rows.forEach((row: any) => {
        byProject[row.name] = parseInt(row.count);
      });

      return {
        total: parseInt(result.rows[0].total),
        byStatus: {
          active: parseInt(result.rows[0].active),
          inactive: parseInt(result.rows[0].inactive),
          maintenance: parseInt(result.rows[0].maintenance),
          reserved: parseInt(result.rows[0].reserved),
        },
        byType,
        bySpace,
        byProject,
        totalCapacity: parseInt(result.rows[0].total_capacity) || 0,
        totalArea: parseFloat(result.rows[0].total_area) || 0,
        totalDevices: parseInt(result.rows[0].total_devices) || 0,
      };
    } catch (error) {
      throw new RoomError(
        'Failed to fetch statistics',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async checkDependencies(id: string): Promise<RoomDependencies> {
    try {
      const result = await db.query(
        'SELECT device_count FROM rooms WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );

      if (result.rows.length === 0) {
        throw new RoomError('Room not found', RoomErrorCodes.NOT_FOUND, 404);
      }

      const deviceCount = result.rows[0].device_count || 0;

      return {
        hasDependencies: deviceCount > 0,
        devices: deviceCount,
      };
    } catch (error: any) {
      if (error instanceof RoomError) throw error;
      throw new RoomError(
        'Failed to check dependencies',
        RoomErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }
}

export default new RoomService();