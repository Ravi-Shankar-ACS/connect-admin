// src/controllers/space.controller.ts
import { Request, Response } from 'express';
import SpaceService from '../services/space.service';
import { SpaceError } from '../models/Space.model';

export class SpaceController {
  async createSpace(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false, error: 'FORBIDDEN',
          message: 'Only admins can create spaces'
        });
      }
      const space = await SpaceService.createSpace(req.body);
      return res.status(201).json({ success: true, data: space, message: 'Space created successfully' });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred' });
    }
  }

  async getAllSpaces(req: Request, res: Response) {
    try {
      const result = await SpaceService.getAllSpaces(req.query);
      return res.status(200).json({ success: true, data: result.spaces, pagination: result.pagination });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch spaces' });
    }
  }

  async getSpace(req: Request, res: Response) {
    try {
      const space = await SpaceService.getSpaceById(req.params.id);
      return res.status(200).json({ success: true, data: space });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch space' });
    }
  }

  async updateSpace(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can update spaces' });
      }
      const space = await SpaceService.updateSpace(req.params.id, req.body);
      return res.status(200).json({ success: true, data: space, message: 'Space updated successfully' });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to update space' });
    }
  }

  async deleteSpace(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can delete spaces' });
      }
      const permanent = req.query.permanent === 'true';
      await SpaceService.deleteSpace(req.params.id, permanent);
      return res.status(200).json({ success: true, message: permanent ? 'Space permanently deleted' : 'Space deleted successfully' });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete space' });
    }
  }

  async activateSpace(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can change space status' });
      }
      const space = await SpaceService.changeStatus(req.params.id, 'active');
      return res.status(200).json({ success: true, data: space, message: 'Space activated successfully' });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to activate space' });
    }
  }

  async deactivateSpace(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can change space status' });
      }
      const space = await SpaceService.changeStatus(req.params.id, 'inactive');
      return res.status(200).json({ success: true, data: space, message: 'Space deactivated successfully' });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to deactivate space' });
    }
  }

  async getSpaceRooms(req: Request, res: Response) {
    try {
      const rooms = await SpaceService.getSpaceRooms(req.params.id);
      return res.status(200).json({ success: true, data: rooms });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch space rooms' });
    }
  }

  async getSpacesByProject(req: Request, res: Response) {
    try {
      const spaces = await SpaceService.getSpacesByProject(req.params.projectId);
      return res.status(200).json({ success: true, data: spaces });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch spaces' });
    }
  }

  async getSpaceStats(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can view statistics' });
      }
      const stats = await SpaceService.getStatistics();
      return res.status(200).json({ success: true, data: stats });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch statistics' });
    }
  }

  async getSpaceDependencies(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can check dependencies' });
      }
      const dependencies = await SpaceService.checkDependencies(req.params.id);
      return res.status(200).json({ success: true, data: dependencies });
    } catch (error: any) {
      if (error instanceof SpaceError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to check dependencies' });
    }
  }
}

export default new SpaceController();