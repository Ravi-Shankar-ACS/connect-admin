// src/controllers/room.controller.ts
import { Request, Response } from 'express';
import RoomService from '../services/room.service';
import { RoomError } from '../models/Room.model';

export class RoomController {
  async createRoom(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can create rooms' });
      }
      const room = await RoomService.createRoom(req.body);
      return res.status(201).json({ success: true, data: room, message: 'Room created successfully' });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred' });
    }
  }

  async getAllRooms(req: Request, res: Response) {
    try {
      const result = await RoomService.getAllRooms(req.query);
      return res.status(200).json({ success: true, data: result.rooms, pagination: result.pagination });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch rooms' });
    }
  }

  async getRoom(req: Request, res: Response) {
    try {
      const room = await RoomService.getRoomById(req.params.id);
      return res.status(200).json({ success: true, data: room });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch room' });
    }
  }

  async updateRoom(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can update rooms' });
      }
      const room = await RoomService.updateRoom(req.params.id, req.body);
      return res.status(200).json({ success: true, data: room, message: 'Room updated successfully' });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to update room' });
    }
  }

  async deleteRoom(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can delete rooms' });
      }
      const permanent = req.query.permanent === 'true';
      await RoomService.deleteRoom(req.params.id, permanent);
      return res.status(200).json({ success: true, message: permanent ? 'Room permanently deleted' : 'Room deleted successfully' });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete room' });
    }
  }

  async activateRoom(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can change room status' });
      }
      const room = await RoomService.changeStatus(req.params.id, 'active');
      return res.status(200).json({ success: true, data: room, message: 'Room activated successfully' });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to activate room' });
    }
  }

  async deactivateRoom(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can change room status' });
      }
      const room = await RoomService.changeStatus(req.params.id, 'inactive');
      return res.status(200).json({ success: true, data: room, message: 'Room deactivated successfully' });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to deactivate room' });
    }
  }

  async getRoomsBySpace(req: Request, res: Response) {
    try {
      const rooms = await RoomService.getRoomsBySpace(req.params.spaceId);
      return res.status(200).json({ success: true, data: rooms });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch rooms' });
    }
  }

  async getRoomHierarchy(req: Request, res: Response) {
    try {
      const hierarchy = await RoomService.getRoomHierarchy(req.params.id);
      return res.status(200).json({ success: true, data: hierarchy });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch room hierarchy' });
    }
  }

  async getRoomStats(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can view statistics' });
      }
      const stats = await RoomService.getStatistics();
      return res.status(200).json({ success: true, data: stats });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch statistics' });
    }
  }

  async getRoomDependencies(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'FORBIDDEN', message: 'Only admins can check dependencies' });
      }
      const dependencies = await RoomService.checkDependencies(req.params.id);
      return res.status(200).json({ success: true, data: dependencies });
    } catch (error: any) {
      if (error instanceof RoomError) {
        return res.status(error.statusCode).json({ success: false, error: error.code, message: error.message });
      }
      return res.status(500).json({ success: false, error: 'INTERNAL_SERVER_ERROR', message: 'Failed to check dependencies' });
    }
  }
}

export default new RoomController();