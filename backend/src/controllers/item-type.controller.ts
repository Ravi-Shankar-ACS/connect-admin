// src/controllers/item-type.controller.ts

import { Request, Response } from 'express';
import ItemTypeService from '../services/item-type.service';
import { 
  CreateItemTypeRequest,
  UpdateItemTypeRequest,
  ItemTypeQuery,
  ItemTypeError,
  isValidItemTypeStatus
} from '../models/ItemType.model';

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

// ============================================
// ITEM TYPE CONTROLLER
// ============================================

class ItemTypeController {

  // ========== CREATE ITEM TYPE ==========
  async createItemType(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { name, vendor_id, description, image_url, synonyms, parameters } = req.body;

      // Validate required fields
      if (!name || !vendor_id) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name and vendor_id are required'
        });
      }

      if (name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ItemTypeError.NAME_TOO_SHORT
        });
      }

      const data: CreateItemTypeRequest = {
        name: name.trim(),
        vendor_id,
        description: description?.trim(),
        image_url,
        synonyms: synonyms || [],
        default_communication_policy_id: req.body.default_communication_policy_id,
        default_messaging_policy_id: req.body.default_messaging_policy_id,
        parameters: parameters || []
      };

      const itemType = await ItemTypeService.createItemType(data, req.user.id);

      return res.status(201).json({
        success: true,
        data: itemType,
        message: `Item Type created successfully${parameters?.length > 0 ? ` with ${parameters.length} parameter(s) linked` : ''}`
      });

    } catch (error: any) {
      console.error('Create item type error:', error);

      if (error.message === ItemTypeError.VENDOR_NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'VENDOR_NOT_FOUND',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.VENDOR_NOT_ACTIVE) {
        return res.status(400).json({
          success: false,
          error: 'VENDOR_NOT_ACTIVE',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.DUPLICATE_NAME) {
        return res.status(409).json({
          success: false,
          error: 'DUPLICATE_NAME',
          message: error.message
        });
      }

      if (error.message.includes(ItemTypeError.PARAMETER_NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'PARAMETER_NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to create item type'
      });
    }
  }

  // ========== GET ALL ITEM TYPES ==========
  async getAllItemTypes(req: Request, res: Response) {
    try {
      const {
        page = DEFAULT_PAGE.toString(),
        limit = DEFAULT_LIMIT.toString(),
        status = 'all',
        vendor_id,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      // Parse and validate query parameters
      const pageNum = Math.max(1, parseInt(page as string) || DEFAULT_PAGE);
      const limitNum = Math.min(
        parseInt(limit as string) || DEFAULT_LIMIT,
        MAX_LIMIT
      );

      // Validate status
      if (status !== 'all' && !isValidItemTypeStatus(status as string)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_STATUS',
          message: ItemTypeError.INVALID_STATUS
        });
      }

      const query: ItemTypeQuery = {
        page: pageNum,
        limit: limitNum,
        status: status as any,
        vendor_id: vendor_id as string,
        search: search as string,
        sortBy: sortBy as any,
        sortOrder: sortOrder as any
      };

      const result = await ItemTypeService.getAllItemTypes(query);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error: any) {
      console.error('Get all item types error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get item types'
      });
    }
  }

  // ========== GET ITEM TYPE BY ID ==========
  async getItemTypeById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const itemType = await ItemTypeService.getItemTypeById(id);

      return res.status(200).json({
        success: true,
        data: itemType
      });

    } catch (error: any) {
      console.error('Get item type by ID error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get item type'
      });
    }
  }

  // ========== UPDATE ITEM TYPE ==========
  async updateItemType(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const data: UpdateItemTypeRequest = req.body;

      // Validate name length if provided
      if (data.name && data.name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ItemTypeError.NAME_TOO_SHORT
        });
      }

      const itemType = await ItemTypeService.updateItemType(id, data, req.user.id);

      return res.status(200).json({
        success: true,
        data: itemType,
        message: 'Item Type updated successfully'
      });

    } catch (error: any) {
      console.error('Update item type error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.LOCKED) {
        return res.status(400).json({
          success: false,
          error: 'LOCKED',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to update item type'
      });
    }
  }

  // ========== DELETE ITEM TYPE ==========
  async deleteItemType(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const permanent = req.query.permanent === 'true';

      await ItemTypeService.deleteItemType(id, permanent);

      return res.status(200).json({
        success: true,
        message: `Item Type ${permanent ? 'deleted' : 'deactivated'} successfully`
      });

    } catch (error: any) {
      console.error('Delete item type error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.HAS_ITEMS) {
        return res.status(400).json({
          success: false,
          error: 'HAS_DEPENDENCIES',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to delete item type'
      });
    }
  }

  // ========== DEACTIVATE ITEM TYPE ==========
  async deactivateItemType(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const itemType = await ItemTypeService.deactivateItemType(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: itemType,
        message: 'Item Type deactivated successfully'
      });

    } catch (error: any) {
      console.error('Deactivate item type error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to deactivate item type'
      });
    }
  }

  // ========== ACTIVATE ITEM TYPE ==========
  async activateItemType(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const itemType = await ItemTypeService.activateItemType(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: itemType,
        message: 'Item Type activated successfully'
      });

    } catch (error: any) {
      console.error('Activate item type error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to activate item type'
      });
    }
  }

  // ========== CHECK DEPENDENCIES ==========
  async checkDependencies(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const dependencies = await ItemTypeService.checkDependencies(id);

      return res.status(200).json({
        success: true,
        data: dependencies
      });

    } catch (error: any) {
      console.error('Check dependencies error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to check dependencies'
      });
    }
  }

  // ========== GET ITEM TYPE STATISTICS ==========
  async getItemTypeStats(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const stats = await ItemTypeService.getItemTypeStats();

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Get item type stats error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get statistics'
      });
    }
  }

  // ========== LINK PARAMETERS ==========
  async linkParameters(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { parameters } = req.body;

      if (!parameters || !Array.isArray(parameters) || parameters.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Parameters array is required'
        });
      }

      await ItemTypeService.linkParameters(id, parameters, req.user.id);

      return res.status(200).json({
        success: true,
        message: `Successfully linked ${parameters.length} parameter(s)`
      });

    } catch (error: any) {
      console.error('Link parameters error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.LOCKED) {
        return res.status(400).json({
          success: false,
          error: 'LOCKED',
          message: error.message
        });
      }

      if (error.message.includes(ItemTypeError.PARAMETER_NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'PARAMETER_NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to link parameters'
      });
    }
  }

  // ========== UNLINK PARAMETER ==========
  async unlinkParameter(req: Request, res: Response) {
    try {
      // Check admin permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ItemTypeError.ADMIN_ONLY
        });
      }

      const { id, parameterId } = req.params;

      await ItemTypeService.unlinkParameter(id, parameterId, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Parameter unlinked successfully'
      });

    } catch (error: any) {
      console.error('Unlink parameter error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message === ItemTypeError.LOCKED) {
        return res.status(400).json({
          success: false,
          error: 'LOCKED',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to unlink parameter'
      });
    }
  }

  // ========== GET LINKED PARAMETERS ==========
  async getLinkedParameters(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const itemType = await ItemTypeService.getItemTypeById(id);

      return res.status(200).json({
        success: true,
        data: {
          parameters: itemType.parameters
        }
      });

    } catch (error: any) {
      console.error('Get linked parameters error:', error);

      if (error.message === ItemTypeError.NOT_FOUND) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get linked parameters'
      });
    }
  }
}

export default new ItemTypeController();