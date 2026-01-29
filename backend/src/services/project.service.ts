// src/services/project.service.ts
// Business logic for project management

import db from '../config/database';
import {
  Project,
  CreateProjectData,
  UpdateProjectData,
  ProjectQuery,
  ProjectStats,
  ProjectDependencies,
  ProjectHierarchy,
  PaginatedProjects,
  ProjectStatus,
  ProjectError,
  ProjectErrorCodes,
  validateCreateProjectData,
  validateUpdateProjectData,
  sanitizeProjectName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} from '../models/Project.model';

export class ProjectService {
  // ============================================
  // CREATE
  // ============================================
  async createProject(
    projectData: CreateProjectData,
    userId?: string
  ): Promise<Project> {
    // Validate input
    const validation = validateCreateProjectData(projectData);
    if (!validation.valid) {
      throw new ProjectError(
        validation.errors.join(', '),
        ProjectErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    const name = sanitizeProjectName(projectData.name);

    try {
      // Generate code
      const codeResult = await db.query('SELECT generate_project_code() as code');
      const code = codeResult.rows[0].code;

      // Check for duplicate name
      const duplicateCheck = await db.query(
        'SELECT id FROM projects WHERE LOWER(name) = LOWER($1) AND deleted_at IS NULL',
        [name]
      );

      if (duplicateCheck.rows.length > 0) {
        throw new ProjectError(
          'A project with this name already exists',
          ProjectErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      // Insert project
      const result = await db.query(
        `INSERT INTO projects (
          name, code, description, location, status,
          image_url, image_hash, image_size_bytes, image_mime_type,
          tags, metadata, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *`,
        [
          name,
          code,
          projectData.description || null,
          projectData.location || null,
          projectData.status || 'active',
          projectData.image_url || null,
          projectData.image_hash || null,
          projectData.image_size_bytes || null,
          projectData.image_mime_type || null,
          projectData.tags || [],
          JSON.stringify(projectData.metadata || {}),
          userId || null,
        ]
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof ProjectError) throw error;
      
      if (error.code === '23505') {
        throw new ProjectError(
          'Duplicate project code or name',
          ProjectErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      throw new ProjectError(
        'Failed to create project',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // READ
  // ============================================
  async getAllProjects(query: ProjectQuery): Promise<PaginatedProjects> {
    const page = Math.max(1, query.page || DEFAULT_PAGE);
    const limit = Math.min(query.limit || DEFAULT_LIMIT, MAX_LIMIT);
    const offset = (page - 1) * limit;
    const sortBy = query.sortBy || 'created_at';
    const sortOrder = query.sortOrder || 'desc';

    try {
      let whereConditions: string[] = ['deleted_at IS NULL'];
      let queryParams: any[] = [];
      let paramIndex = 1;

      // Filter by status
      if (query.status) {
        whereConditions.push(`status = $${paramIndex}`);
        queryParams.push(query.status);
        paramIndex++;
      }

      // Filter by location
      if (query.location) {
        whereConditions.push(`location ILIKE $${paramIndex}`);
        queryParams.push(`%${query.location}%`);
        paramIndex++;
      }

      // Filter by tags
      if (query.tags && query.tags.length > 0) {
        whereConditions.push(`tags && $${paramIndex}`);
        queryParams.push(query.tags);
        paramIndex++;
      }

      // Search
      if (query.search) {
        whereConditions.push(`(
          name ILIKE $${paramIndex} OR 
          description ILIKE $${paramIndex} OR
          location ILIKE $${paramIndex} OR
          code ILIKE $${paramIndex}
        )`);
        queryParams.push(`%${query.search}%`);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 
        ? `WHERE ${whereConditions.join(' AND ')}` 
        : '';

      // Get total count
      const countResult = await db.query(
        `SELECT COUNT(*) as total FROM projects_with_counts ${whereClause}`,
        queryParams
      );
      const total = parseInt(countResult.rows[0].total);

      // Get projects
      const result = await db.query(
        `SELECT * FROM projects_with_counts 
         ${whereClause}
         ORDER BY ${sortBy} ${sortOrder}
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...queryParams, limit, offset]
      );

      const totalPages = Math.ceil(total / limit);

      return {
        projects: result.rows,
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
      throw new ProjectError(
        'Failed to fetch projects',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getProjectById(id: string): Promise<Project> {
    try {
      const result = await db.query(
        `SELECT p.*,
          (SELECT COUNT(*)::INTEGER FROM spaces WHERE project_id = p.id AND deleted_at IS NULL) as space_count,
          (SELECT COUNT(*)::INTEGER FROM rooms r 
           INNER JOIN spaces s ON r.space_id = s.id 
           WHERE s.project_id = p.id AND r.deleted_at IS NULL AND s.deleted_at IS NULL) as room_count
        FROM projects p
        WHERE p.id = $1 AND p.deleted_at IS NULL`,
        [id]
      );

      if (result.rows.length === 0) {
        throw new ProjectError(
          'Project not found',
          ProjectErrorCodes.NOT_FOUND,
          404
        );
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof ProjectError) throw error;
      throw new ProjectError(
        'Failed to fetch project',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // UPDATE
  // ============================================
  async updateProject(
    id: string,
    updateData: UpdateProjectData
  ): Promise<Project> {
    const validation = validateUpdateProjectData(updateData);
    if (!validation.valid) {
      throw new ProjectError(
        validation.errors.join(', '),
        ProjectErrorCodes.VALIDATION_ERROR,
        400
      );
    }

    try {
      // Check if project exists
      await this.getProjectById(id);

      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updateData.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        values.push(sanitizeProjectName(updateData.name));
        paramIndex++;
      }

      if (updateData.description !== undefined) {
        updates.push(`description = $${paramIndex}`);
        values.push(updateData.description);
        paramIndex++;
      }

      if (updateData.location !== undefined) {
        updates.push(`location = $${paramIndex}`);
        values.push(updateData.location);
        paramIndex++;
      }

      if (updateData.status !== undefined) {
        updates.push(`status = $${paramIndex}`);
        values.push(updateData.status);
        paramIndex++;
      }

      if (updateData.image_url !== undefined) {
        updates.push(`image_url = $${paramIndex}`);
        values.push(updateData.image_url);
        paramIndex++;
      }

      if (updateData.image_hash !== undefined) {
        updates.push(`image_hash = $${paramIndex}`);
        values.push(updateData.image_hash);
        paramIndex++;
      }

      if (updateData.image_size_bytes !== undefined) {
        updates.push(`image_size_bytes = $${paramIndex}`);
        values.push(updateData.image_size_bytes);
        paramIndex++;
      }

      if (updateData.image_mime_type !== undefined) {
        updates.push(`image_mime_type = $${paramIndex}`);
        values.push(updateData.image_mime_type);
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
        return await this.getProjectById(id);
      }

      values.push(id);
      const result = await db.query(
        `UPDATE projects SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof ProjectError) throw error;

      if (error.code === '23505') {
        throw new ProjectError(
          'A project with this name already exists',
          ProjectErrorCodes.DUPLICATE_NAME,
          409
        );
      }

      throw new ProjectError(
        'Failed to update project',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // DELETE
  // ============================================
  async deleteProject(id: string, permanent: boolean = false): Promise<void> {
    try {
      // Check if project exists
      await this.getProjectById(id);

      // Check dependencies
      const dependencies = await this.checkDependencies(id);
      if (dependencies.hasDependencies) {
        throw new ProjectError(
          `Cannot delete project: has ${dependencies.spaces} space(s)`,
          ProjectErrorCodes.HAS_DEPENDENCIES,
          409
        );
      }

      if (permanent) {
        await db.query('DELETE FROM projects WHERE id = $1', [id]);
      } else {
        await db.query(
          'UPDATE projects SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
          [id]
        );
      }
    } catch (error: any) {
      if (error instanceof ProjectError) throw error;
      throw new ProjectError(
        'Failed to delete project',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATUS MANAGEMENT
  // ============================================
  async changeStatus(id: string, status: ProjectStatus): Promise<Project> {
    return await this.updateProject(id, { status });
  }

  // ============================================
  // RELATIONSHIPS
  // ============================================
  async getProjectSpaces(id: string): Promise<any[]> {
    try {
      const result = await db.query(
        'SELECT * FROM spaces_with_counts WHERE project_id = $1 ORDER BY name',
        [id]
      );
      return result.rows;
    } catch (error) {
      throw new ProjectError(
        'Failed to fetch project spaces',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async getProjectHierarchy(id: string): Promise<ProjectHierarchy> {
    try {
      const project = await this.getProjectById(id);
      const spaces = await this.getProjectSpaces(id);

      return {
        project,
        spaces: spaces.map(s => ({
          id: s.id,
          name: s.name,
          code: s.code,
          room_count: s.room_count || 0,
        })),
      };
    } catch (error: any) {
      if (error instanceof ProjectError) throw error;
      throw new ProjectError(
        'Failed to fetch project hierarchy',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  // ============================================
  // STATISTICS
  // ============================================
  async getStatistics(): Promise<ProjectStats> {
    try {
      const result = await db.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE status = 'active') as active,
          COUNT(*) FILTER (WHERE status = 'inactive') as inactive,
          COUNT(*) FILTER (WHERE status = 'planning') as planning,
          COUNT(*) FILTER (WHERE status = 'completed') as completed,
          COUNT(*) FILTER (WHERE status = 'on_hold') as on_hold
        FROM projects WHERE deleted_at IS NULL
      `);

      const locationResult = await db.query(`
        SELECT location, COUNT(*) as count
        FROM projects
        WHERE deleted_at IS NULL AND location IS NOT NULL
        GROUP BY location
      `);

      const countsResult = await db.query(`
        SELECT 
          SUM(space_count)::INTEGER as total_spaces,
          SUM(room_count)::INTEGER as total_rooms
        FROM projects_with_counts
      `);

      const byLocation: Record<string, number> = {};
      locationResult.rows.forEach((row: any) => {
        byLocation[row.location] = parseInt(row.count);
      });

      return {
        total: parseInt(result.rows[0].total),
        byStatus: {
          active: parseInt(result.rows[0].active),
          inactive: parseInt(result.rows[0].inactive),
          planning: parseInt(result.rows[0].planning),
          completed: parseInt(result.rows[0].completed),
          on_hold: parseInt(result.rows[0].on_hold),
        },
        byLocation,
        totalSpaces: countsResult.rows[0].total_spaces || 0,
        totalRooms: countsResult.rows[0].total_rooms || 0,
      };
    } catch (error) {
      throw new ProjectError(
        'Failed to fetch statistics',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }

  async checkDependencies(id: string): Promise<ProjectDependencies> {
    try {
      const countResult = await db.query(
        `SELECT 
          COUNT(DISTINCT s.id) as space_count,
          COUNT(DISTINCT r.id) as room_count
        FROM projects p
        LEFT JOIN spaces s ON p.id = s.project_id AND s.deleted_at IS NULL
        LEFT JOIN rooms r ON s.id = r.space_id AND r.deleted_at IS NULL
        WHERE p.id = $1 AND p.deleted_at IS NULL`,
        [id]
      );

      const spaceCount = parseInt(countResult.rows[0].space_count);
      const roomCount = parseInt(countResult.rows[0].room_count);

      return {
        hasDependencies: spaceCount > 0,
        spaces: spaceCount,
        rooms: roomCount,
      };
    } catch (error) {
      throw new ProjectError(
        'Failed to check dependencies',
        ProjectErrorCodes.DATABASE_ERROR,
        500
      );
    }
  }
}

export default new ProjectService();