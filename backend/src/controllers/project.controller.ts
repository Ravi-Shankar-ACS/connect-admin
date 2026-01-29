// src/controllers/project.controller.ts
// HTTP request handlers for project endpoints

import { Request, Response } from 'express';
import ProjectService from '../services/project.service';
import { ProjectError } from '../models/Project.model';

export class ProjectController {
  // CREATE
  async createProject(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can create projects'
        });
      }

      const project = await ProjectService.createProject(req.body, req.user.id);
      
      return res.status(201).json({
        success: true,
        data: project,
        message: 'Project created successfully'
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred'
      });
    }
  }

  // READ
  async getAllProjects(req: Request, res: Response) {
    try {
      const result = await ProjectService.getAllProjects(req.query);
      
      return res.status(200).json({
        success: true,
        data: result.projects,
        pagination: result.pagination
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch projects'
      });
    }
  }

  async getProject(req: Request, res: Response) {
    try {
      const project = await ProjectService.getProjectById(req.params.id);
      
      return res.status(200).json({
        success: true,
        data: project
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch project'
      });
    }
  }

  // UPDATE
  async updateProject(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can update projects'
        });
      }

      const project = await ProjectService.updateProject(req.params.id, req.body);
      
      return res.status(200).json({
        success: true,
        data: project,
        message: 'Project updated successfully'
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to update project'
      });
    }
  }

  // DELETE
  async deleteProject(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can delete projects'
        });
      }

      const permanent = req.query.permanent === 'true';
      await ProjectService.deleteProject(req.params.id, permanent);
      
      return res.status(200).json({
        success: true,
        message: permanent ? 'Project permanently deleted' : 'Project deleted successfully'
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to delete project'
      });
    }
  }

  // STATUS
  async activateProject(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can change project status'
        });
      }

      const project = await ProjectService.changeStatus(req.params.id, 'active');
      
      return res.status(200).json({
        success: true,
        data: project,
        message: 'Project activated successfully'
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to activate project'
      });
    }
  }

  async deactivateProject(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can change project status'
        });
      }

      const project = await ProjectService.changeStatus(req.params.id, 'inactive');
      
      return res.status(200).json({
        success: true,
        data: project,
        message: 'Project deactivated successfully'
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to deactivate project'
      });
    }
  }

  // RELATIONSHIPS
  async getProjectSpaces(req: Request, res: Response) {
    try {
      const spaces = await ProjectService.getProjectSpaces(req.params.id);
      
      return res.status(200).json({
        success: true,
        data: spaces
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch project spaces'
      });
    }
  }

  async getProjectHierarchy(req: Request, res: Response) {
    try {
      const hierarchy = await ProjectService.getProjectHierarchy(req.params.id);
      
      return res.status(200).json({
        success: true,
        data: hierarchy
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch project hierarchy'
      });
    }
  }

  // STATISTICS
  async getProjectStats(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can view statistics'
        });
      }

      const stats = await ProjectService.getStatistics();
      
      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch statistics'
      });
    }
  }

  async getProjectDependencies(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can check dependencies'
        });
      }

      const dependencies = await ProjectService.checkDependencies(req.params.id);
      
      return res.status(200).json({
        success: true,
        data: dependencies
      });
    } catch (error: any) {
      if (error instanceof ProjectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to check dependencies'
      });
    }
  }
}

export default new ProjectController();