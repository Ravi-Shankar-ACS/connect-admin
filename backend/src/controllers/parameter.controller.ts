// parameter.controller.ts
// API controllers for parameter management - matches vendor.controller.ts patterns

import { Request, Response } from 'express';
import ParameterService from '../services/parameter.service';
import {
  CreateParameterData,
  UpdateParameterData,
  CloneParameterData,
  LinkVendorData,
  ParameterQuery,
  ParameterError,
  isValidVariableType,
  isValidParameterStatus,
  isValidParameterKey,
  isValidParameterName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT
} from '../models/Parameter.model';

export class ParameterController {
  // ========== CREATE PARAMETER ==========
  async createParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const {
        name,
        key,
        variable_type,
        is_constant = false,
        constant_value,
        range_min,
        range_max,
        enum_element_type,
        enum_values,
        pin_count,
        pin_type,
        unit,
        validation_rules,
        default_value,
        status = 'active'
      } = req.body;

      // Validate required fields
      if (!name || !variable_type) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name and variable_type are required'
        });
      }

      // Validate name
      if (!isValidParameterName(name)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_NAME
        });
      }

      // Validate variable type
      if (!isValidVariableType(variable_type)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_TYPE
        });
      }

      // Validate key if provided
      if (key && !isValidParameterKey(key)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_KEY
        });
      }

      // Validate status if provided
      if (status && !isValidParameterStatus(status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_STATUS
        });
      }

      // Validate range if provided
      if ((variable_type === 'INTEGER_RANGE' || variable_type === 'FLOAT_RANGE')) {
        if (range_min === undefined || range_max === undefined || range_min >= range_max) {
          return res.status(400).json({
            success: false,
            error: 'VALIDATION_ERROR',
            message: ParameterError.INVALID_RANGE
          });
        }
      }

      // Validate enum if type is ENUM
      if (variable_type === 'ENUM') {
        if (!enum_element_type || !enum_values || enum_values.length === 0) {
          return res.status(400).json({
            success: false,
            error: 'VALIDATION_ERROR',
            message: ParameterError.INVALID_ENUM
          });
        }
      }

      // Create parameter data
      const parameterData: CreateParameterData = {
        name,
        key,
        variable_type,
        is_constant,
        constant_value,
        range_min,
        range_max,
        enum_element_type,
        enum_values,
        pin_count,
        pin_type,
        unit,
        validation_rules,
        default_value,
        status
      };

      // Create parameter
      const parameter = await ParameterService.createParameter(
        parameterData,
        req.user.id
      );

      return res.status(201).json({
        success: true,
        data: parameter,
        message: 'Parameter created successfully'
      });

    } catch (error: any) {
      console.error('Create parameter error:', error);
      
      if (error.message.includes(ParameterError.KEY_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: ParameterError.KEY_EXISTS
        });
      }

      if (error.message.includes(ParameterError.NAME_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: ParameterError.NAME_EXISTS
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to create parameter'
      });
    }
  }

  // ========== GET PARAMETER BY ID ==========
  async getParameter(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const parameter = await ParameterService.getParameterById(id);
      
      if (!parameter) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      return res.status(200).json({
        success: true,
        data: {
            parameter: parameter  // Wrap the parameter in a "parameter" property
        }
      });

    } catch (error: any) {
      console.error('Get parameter error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get parameter'
      });
    }
  }

  // ========== UPDATE PARAMETER ==========
  async updateParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const updateData: UpdateParameterData = req.body;

      // Validate name if provided
      if (updateData.name !== undefined && !isValidParameterName(updateData.name)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_NAME
        });
      }

      // Validate status if provided
      if (updateData.status !== undefined && !isValidParameterStatus(updateData.status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_STATUS
        });
      }

      const parameter = await ParameterService.updateParameter(
        id, 
        updateData, 
        req.user.id
      );

      return res.status(200).json({
        success: true,
        data: parameter,
        message: 'Parameter updated successfully'
      });

    } catch (error: any) {
      console.error('Update parameter error:', error);
      
      if (error.message.includes(ParameterError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      if (error.message.includes('Cannot update')) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: error.message
        });
      }

      if (error.message.includes(ParameterError.KEY_IMMUTABLE)) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: ParameterError.KEY_IMMUTABLE
        });
      }

      if (error.message.includes(ParameterError.NAME_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: ParameterError.NAME_EXISTS
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to update parameter'
      });
    }
  }

  // ========== DELETE PARAMETER ==========
  async deleteParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { permanent = 'false' } = req.query;

      const isPermanent = permanent === 'true';

      await ParameterService.deleteParameter(id, isPermanent, req.user.id);

      return res.status(200).json({
        success: true,
        message: `Parameter ${isPermanent ? 'permanently deleted' : 'soft deleted'} successfully`
      });

    } catch (error: any) {
      console.error('Delete parameter error:', error);
      
      if (error.message.includes(ParameterError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      if (error.message.includes(ParameterError.HAS_DEPENDENCIES)) {
        return res.status(400).json({
          success: false,
          error: 'DEPENDENCY_ERROR',
          message: ParameterError.HAS_DEPENDENCIES
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to delete parameter'
      });
    }
  }

  // ========== DEACTIVATE PARAMETER ==========
  async deactivateParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const parameter = await ParameterService.deactivateParameter(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: parameter,
        message: 'Parameter deactivated successfully'
      });

    } catch (error: any) {
      console.error('Deactivate parameter error:', error);
      
      if (error.message.includes(ParameterError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to deactivate parameter'
      });
    }
  }

  // ========== ACTIVATE PARAMETER ==========
  async activateParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const parameter = await ParameterService.activateParameter(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: parameter,
        message: 'Parameter activated successfully'
      });

    } catch (error: any) {
      console.error('Activate parameter error:', error);
      
      if (error.message.includes(ParameterError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to activate parameter'
      });
    }
  }

  // ========== GET ALL PARAMETERS ==========
  async getAllParameters(req: Request, res: Response) {
    try {
      const {
        page = DEFAULT_PAGE.toString(),
        limit = DEFAULT_LIMIT.toString(),
        status,
        variable_type,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      // Parse query parameters
      const pageNum = Math.max(1, parseInt(page as string) || DEFAULT_PAGE);
      const limitNum = Math.min(
        parseInt(limit as string) || DEFAULT_LIMIT,
        MAX_LIMIT
      );

      // Parse arrays
      const statusArray = status 
        ? (Array.isArray(status) ? status : [status])
            .filter(s => isValidParameterStatus(s as string))
        : undefined;

      const typeArray = variable_type
        ? (Array.isArray(variable_type) ? variable_type : [variable_type])
            .filter(t => isValidVariableType(t as string))
        : undefined;

      const query: ParameterQuery = {
        page: pageNum,
        limit: limitNum,
        status: statusArray?.[0] as any, // Single status for now
        variable_type: typeArray?.[0] as any, // Single type for now
        search: search as string | undefined,
        sortBy: sortBy as 'name' | 'created_at' | 'updated_at' | 'key',
        sortOrder: sortOrder as 'asc' | 'desc'
      };

      const result = await ParameterService.getAllParameters(query);

      return res.status(200).json({
        success: true,
        data: {
          parameters: result.parameters,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: result.pagination.total,
            totalPages: result.pagination.totalPages,
            hasNext: result.pagination.hasNext,
            hasPrevious: result.pagination.hasPrevious
          }
        }
      });

    } catch (error: any) {
      console.error('Get all parameters error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get parameters'
      });
    }
  }

  // ========== GET PARAMETER STATISTICS ==========
  async getParameterStats(req: Request, res: Response) {
    try {
      // Check user permissions - only admins can see stats
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const stats = await ParameterService.getParameterStats();

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Get parameter stats error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get parameter statistics'
      });
    }
  }

  // ========== CHECK PARAMETER DEPENDENCIES ==========
  async checkDependencies(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const dependencies = await ParameterService.checkDependencies(id);

      return res.status(200).json({
        success: true,
        data: dependencies
      });

    } catch (error: any) {
      console.error('Check parameter dependencies error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to check parameter dependencies'
      });
    }
  }

  // ========== GET LINKED VENDORS ==========
// ========== GET LINKED VENDORS ==========
async getLinkedVendors(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const vendors = await ParameterService.getLinkedVendors(id);

    return res.status(200).json({
      success: true,
      data: {
        vendors: vendors  // Wrap in data.vendors
      }
    });

  } catch (error: any) {
    console.error('Get linked vendors error:', error);
    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: 'Failed to get linked vendors'
    });
  }
}

  // ========== LINK PARAMETER TO VENDOR ==========
  async linkToVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { vendor_id, is_required, default_value, validation_rules, display_order } = req.body;

      // Validate required fields
      if (!vendor_id) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'vendor_id is required'
        });
      }

      const linkData: LinkVendorData = {
        vendor_id,
        is_required,
        default_value,
        validation_rules,
        display_order
      };

      await ParameterService.linkToVendor(id, vendor_id, linkData, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Parameter linked to vendor successfully'
      });

    } catch (error: any) {
      console.error('Link to vendor error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message.includes('already linked')) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: error.message
        });
      }

      if (error.message.includes('inactive')) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to link parameter to vendor'
      });
    }
  }

  // ========== UNLINK PARAMETER FROM VENDOR ==========
  async unlinkFromVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { vendor_id } = req.body;

      // Validate required fields
      if (!vendor_id) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'vendor_id is required'
        });
      }

    //   const unlinkData: UnlinkVendorData = { vendor_id };

      await ParameterService.unlinkFromVendor(id, vendor_id, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Parameter unlinked from vendor successfully'
      });

    } catch (error: any) {
      console.error('Unlink from vendor error:', error);
      
      if (error.message.includes('not linked')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to unlink parameter from vendor'
      });
    }
  }

  // ========== CLONE PARAMETER ==========
  async cloneParameter(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: ParameterError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { name, key } = req.body;

      // Validate required fields
      if (!name || !key) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name and key are required for cloning'
        });
      }

      // Validate key format
      if (!isValidParameterKey(key)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_KEY
        });
      }

      const cloneData: CloneParameterData = { name, key };

      const clonedParameter = await ParameterService.cloneParameter(
        id, 
        cloneData, 
        req.user.id
      );

      return res.status(201).json({
        success: true,
        data: clonedParameter,
        message: 'Parameter cloned successfully'
      });

    } catch (error: any) {
      console.error('Clone parameter error:', error);
      
      if (error.message.includes(ParameterError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: ParameterError.NOT_FOUND
        });
      }

      if (error.message.includes(ParameterError.KEY_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: ParameterError.KEY_EXISTS
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to clone parameter'
      });
    }
  }

  // ========== VALIDATE PARAMETER KEY ==========
  async validateParameterKey(req: Request, res: Response) {
    try {
      const { key } = req.params;
      const { excludeId } = req.query;

      // Validate key format
      if (!isValidParameterKey(key)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: ParameterError.INVALID_KEY
        });
      }

      // Check if key exists
      const existing = await ParameterService.getParameterByKey(key);
      
      const isAvailable = !existing || (excludeId && existing.id === excludeId);

      return res.status(200).json({
        success: true,
        data: {
          key,
          available: isAvailable,
          exists: !!existing,
          existingParameter: isAvailable ? null : {
            id: existing?.id,
            name: existing?.name
          }
        }
      });

    } catch (error: any) {
      console.error('Validate parameter key error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to validate parameter key'
      });
    }
  }
}

// Export singleton instance (matching vendor pattern)
export default new ParameterController();