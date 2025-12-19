import { Request, Response } from 'express';
import db from '../config/database';
import VendorService from '../services/vendor.service';
import { 
  VendorStatus, 
  IndustryType, 
  isValidIndustry, 
  isValidStatus,
  isValidAuthType,
  generateVendorCode  // ADDED IMPORT
} from '../models/Vendor.model';

export class VendorController {
  // ========== CREATE VENDOR ==========
  async createVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can create vendors'
        });
      }

      const {
        name,
        industry,
        description = '',
        code,
        status = 'pending',
        image_url,
        image_hash,
        image_size_bytes,
        image_mime_type
      } = req.body;

      // Validate required fields
      if (!name || !industry) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name and industry are required'
        });
      }

      // Validate industry
      if (!isValidIndustry(industry)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Invalid industry type'
        });
      }

      // Validate status if provided
      if (status && !isValidStatus(status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Invalid status'
        });
      }

      // Validate code pattern if provided
      if (code && !/^[A-Z0-9_-]{2,50}$/.test(code)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Code must contain only uppercase letters, numbers, dashes, and underscores (2-50 characters)'
        });
      }

      // Generate code if not provided or empty - FIX ADDED HERE
      let finalCode = code;
      if (!finalCode || finalCode.trim() === '') {
        finalCode = generateVendorCode(name);
      }

      // Create vendor
      const vendor = await VendorService.createVendor({
        name,
        industry: industry as IndustryType,
        description,
        code: finalCode,  // Use the generated/validated code
        status: status as VendorStatus,
        image_url,
        image_hash,
        image_size_bytes,
        image_mime_type,
        created_by: req.user.id
      });

      return res.status(201).json({
        success: true,
        data: vendor,
        message: 'Vendor created successfully'
      });

    } catch (error: any) {
      console.error('Create vendor error:', error);
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to create vendor'
      });
    }
  }

  // ========== GET VENDOR BY ID ==========
  async getVendor(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const vendor = await VendorService.getVendorById(id);
      
      if (!vendor) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'Vendor not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: vendor
      });

    } catch (error: any) {
      console.error('Get vendor error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get vendor'
      });
    }
  }

  // ========== UPDATE VENDOR ==========
  async updateVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can update vendors'
        });
      }

      const { id } = req.params;
      const updateData = req.body;

      // Validate industry if provided
      if (updateData.industry && !isValidIndustry(updateData.industry)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Invalid industry type'
        });
      }

      // Validate status if provided
      if (updateData.status && !isValidStatus(updateData.status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Invalid status'
        });
      }

      const vendor = await VendorService.updateVendor(id, updateData);

      return res.status(200).json({
        success: true,
        data: vendor,
        message: 'Vendor updated successfully'
      });

    } catch (error: any) {
      console.error('Update vendor error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message.includes('Cannot update')) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to update vendor'
      });
    }
  }

  // ========== DELETE VENDOR ==========
  async deleteVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can delete vendors'
        });
      }

      const { id } = req.params;
      const { permanent = 'false' } = req.query;

      const isPermanent = permanent === 'true';

      await VendorService.deleteVendor(id, isPermanent);

      return res.status(200).json({
        success: true,
        message: `Vendor ${isPermanent ? 'permanently deleted' : 'soft deleted'} successfully`
      });

    } catch (error: any) {
      console.error('Delete vendor error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'Vendor not found'
        });
      }

      if (error.message.includes('dependencies')) {
        return res.status(400).json({
          success: false,
          error: 'DEPENDENCY_ERROR',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to delete vendor'
      });
    }
  }

  // ========== DEACTIVATE VENDOR ==========
  async deactivateVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can deactivate vendors'
        });
      }

      const { id } = req.params;

      const vendor = await VendorService.deactivateVendor(id);

      return res.status(200).json({
        success: true,
        data: vendor,
        message: 'Vendor deactivated successfully'
      });

    } catch (error: any) {
      console.error('Deactivate vendor error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to deactivate vendor'
      });
    }
  }

  // ========== ACTIVATE VENDOR ==========
  async activateVendor(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can activate vendors'
        });
      }

      const { id } = req.params;

      const vendor = await VendorService.activateVendor(id);

      return res.status(200).json({
        success: true,
        data: vendor,
        message: 'Vendor activated successfully'
      });

    } catch (error: any) {
      console.error('Activate vendor error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to activate vendor'
      });
    }
  }

  // ========== GET ALL VENDORS ==========
  async getAllVendors(req: Request, res: Response) {
    try {
      const {
        page = '1',
        limit = '25',
        status,
        industry,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      // Parse query parameters
      const pageNum = parseInt(page as string) || 1;
      const limitNum = parseInt(limit as string) || 25;

      // Parse arrays
      const statusArray = status 
        ? (Array.isArray(status) ? status : [status]).filter(s => isValidStatus(s as string))
        : undefined;

      const industryArray = industry
        ? (Array.isArray(industry) ? industry : [industry]).filter(i => isValidIndustry(i as string))
        : undefined;

      const result = await VendorService.getAllVendors({
        page: pageNum,
        limit: limitNum,
        status: statusArray as VendorStatus[] | undefined,
        industry: industryArray as IndustryType[] | undefined,
        search: search as string | undefined,
        sortBy: sortBy as 'name' | 'created_at' | 'updated_at',
        sortOrder: sortOrder as 'asc' | 'desc'
      });

      return res.status(200).json({
        success: true,
        data: {
          vendors: result.vendors,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: result.total,
            totalPages: Math.ceil(result.total / limitNum),
            hasNext: pageNum < Math.ceil(result.total / limitNum),
            hasPrevious: pageNum > 1
          }
        }
      });

    } catch (error: any) {
      console.error('Get all vendors error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get vendors'
      });
    }
  }

  // ========== GET VENDOR STATS ==========
  async getVendorStats(req: Request, res: Response) {
    try {
      // Check user permissions - only admins can see stats
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can view vendor statistics'
        });
      }

      const stats = await VendorService.getVendorStats();

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Get vendor stats error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get vendor statistics'
      });
    }
  }

  // ========== GET VENDOR DEPENDENCIES ==========
  async getVendorDependencies(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can view vendor dependencies'
        });
      }

      const { id } = req.params;
      const dependencies = await VendorService.checkDependencies(id);

      return res.status(200).json({
        success: true,
        data: dependencies
      });

    } catch (error: any) {
      console.error('Get vendor dependencies error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get vendor dependencies'
      });
    }
  }

  // ========== GET VENDOR AUTH CONFIG ==========
  async getVendorAuthConfig(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can view vendor auth config'
        });
      }

      const { id } = req.params;
      const authConfig = await VendorService.getVendorAuthConfig(id);

      if (!authConfig) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'Vendor auth config not found'
        });
      }

      // Mask sensitive data
      const maskedConfig = { ...authConfig };
      if (maskedConfig.oauth2_client_secret_encrypted) {
        maskedConfig.oauth2_client_secret_encrypted = '••••••';
      }
      if (maskedConfig.api_key_value_encrypted) {
        maskedConfig.api_key_value_encrypted = '••••••';
      }
      if (maskedConfig.basic_auth_password_encrypted) {
        maskedConfig.basic_auth_password_encrypted = '••••••';
      }
      if (maskedConfig.jwt_secret_encrypted) {
        maskedConfig.jwt_secret_encrypted = '••••••';
      }

      return res.status(200).json({
        success: true,
        data: maskedConfig
      });

    } catch (error: any) {
      console.error('Get vendor auth config error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get vendor auth config'
      });
    }
  }

  // ========== GET VENDOR PARAMETERS ==========
async getVendorParameters(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const query = `
      SELECT p.*, 
             vp.is_required, vp.default_value, vp.validation_rules,
             vp.display_order, vp.linked_at
      FROM parameters p
      JOIN vendor_parameters vp ON p.id = vp.parameter_id
      WHERE vp.vendor_id = $1 AND p.deleted_at IS NULL
      ORDER BY vp.display_order, p.name
    `;

    const result = await db.query(query, [id]);

    return res.status(200).json({
      success: true,
      data: {
        parameters: result.rows
      }
    });
  } catch (error: any) {
    console.error('Get vendor parameters error:', error);
    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: 'Failed to get vendor parameters'
    });
  }
}

  // ========== SAVE VENDOR AUTH CONFIG ==========
  async saveVendorAuthConfig(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'Only admins can save vendor auth config'
        });
      }

      const { id } = req.params;
      const authData = req.body;

      // Validate auth type
      if (!authData.auth_type || !isValidAuthType(authData.auth_type)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Invalid authentication type'
        });
      }

      // Add created_by user
      const configToSave = {
        ...authData,
        vendor_id: id,
        created_by_user_id: req.user.id
      };

      const savedConfig = await VendorService.saveVendorAuthConfig(configToSave);

      // Mask sensitive data in response
      if (savedConfig.oauth2_client_secret_encrypted) {
        savedConfig.oauth2_client_secret_encrypted = '••••••';
      }
      if (savedConfig.api_key_value_encrypted) {
        savedConfig.api_key_value_encrypted = '••••••';
      }
      if (savedConfig.basic_auth_password_encrypted) {
        savedConfig.basic_auth_password_encrypted = '••••••';
      }
      if (savedConfig.jwt_secret_encrypted) {
        savedConfig.jwt_secret_encrypted = '••••••';
      }

      return res.status(200).json({
        success: true,
        data: savedConfig,
        message: 'Vendor auth config saved successfully'
      });

    } catch (error: any) {
      console.error('Save vendor auth config error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to save vendor auth config'
      });
    }
  }
}

export default new VendorController();