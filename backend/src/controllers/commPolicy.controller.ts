// src/controllers/commPolicy.controller.ts
// API controllers for communication policy management

import { Request, Response } from 'express';
import CommPolicyService from '../services/commPolicy.service';
import {
  CreateCommPolicyData,
  UpdateCommPolicyData,
  LinkItemTypeData,
  CommPolicyQuery,
  CommPolicyError,
  isValidProtocol,
  isValidAuthMode,
  isValidPolicyStatus,
  isValidCentricType,
  isValidPolicyName,
  isValidGroupName,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT
} from '../models/CommPolicy.model';

export class CommPolicyController {
  // ============================================
  // CREATE POLICY
  // ============================================
  async createPolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const {
        name,
        description,
        icon,
        image_url,
        group_name,
        protocol,
        auth_mode,
        firmware_controlled,
        centric_type,
        topic,
        message_structure,
        need_confirmation,
        confirmation_structure,
        payload_topics,
        payload_message_structure,
        payload_confirmation_structure,
        connection_constraints,
        status
      } = req.body;

      // Validate required fields
      if (!name || !group_name || !protocol || !auth_mode || !centric_type) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Name, group_name, protocol, auth_mode, and centric_type are required'
        });
      }

      // Validate name
      if (!isValidPolicyName(name)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_NAME
        });
      }

      // Validate group name
      if (!isValidGroupName(group_name)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_GROUP
        });
      }

      // Validate protocol
      if (!isValidProtocol(protocol)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_PROTOCOL
        });
      }

      // Validate auth mode
      if (!isValidAuthMode(auth_mode)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_AUTH
        });
      }

      // Validate centric type
      if (!isValidCentricType(centric_type)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_CENTRIC
        });
      }

      // Validate centric-type-specific fields
      if (centric_type === 'TOPIC') {
        if (!topic || !message_structure) {
          return res.status(400).json({
            success: false,
            error: 'VALIDATION_ERROR',
            message: 'Topic and message_structure are required for topic-centric policies'
          });
        }
      }

      if (centric_type === 'PAYLOAD') {
        if (!payload_topics || payload_topics.length === 0 || !payload_message_structure) {
          return res.status(400).json({
            success: false,
            error: 'VALIDATION_ERROR',
            message: 'Payload topics and message structure are required for payload-centric policies'
          });
        }
      }

      // Validate status if provided
      if (status && !isValidPolicyStatus(status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_STATUS
        });
      }

      // Create policy
      const policyData: CreateCommPolicyData = {
        name,
        description,
        icon,
        image_url,
        group_name,
        protocol,
        auth_mode,
        firmware_controlled,
        centric_type,
        topic,
        message_structure,
        need_confirmation,
        confirmation_structure,
        payload_topics,
        payload_message_structure,
        payload_confirmation_structure,
        connection_constraints,
        status
      };

      const policy = await CommPolicyService.createPolicy(
        policyData,
        req.user.id
      );

      return res.status(201).json({
        success: true,
        data: { policy },
        message: 'Communication policy created successfully'
      });

    } catch (error: any) {
      console.error('Create policy error:', error);

      if (error.message.includes(CommPolicyError.NAME_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: CommPolicyError.NAME_EXISTS
        });
      }

      if (error.message.includes(CommPolicyError.GROUP_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: CommPolicyError.GROUP_EXISTS
        });
      }

      if (error.message.includes(CommPolicyError.INVALID_STRUCTURE)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_STRUCTURE
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to create communication policy'
      });
    }
  }

  // ============================================
  // GET ALL POLICIES
  // ============================================
  async getAllPolicies(req: Request, res: Response) {
    try {
      const query: CommPolicyQuery = {
        page: parseInt(req.query.page as string) || DEFAULT_PAGE,
        limit: Math.min(
          parseInt(req.query.limit as string) || DEFAULT_LIMIT,
          MAX_LIMIT
        ),
        status: req.query.status as any,
        protocol: req.query.protocol as any,
        centric_type: req.query.centric_type as any,
        search: req.query.search as string,
        sortBy: req.query.sortBy as string || 'created_at',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      };

      const result = await CommPolicyService.getAllPolicies(query);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error: any) {
      console.error('Get policies error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get communication policies'
      });
    }
  }

  // ============================================
  // GET POLICY BY ID
  // ============================================
  async getPolicy(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const policy = await CommPolicyService.getPolicyById(id);

      if (!policy) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      return res.status(200).json({
        success: true,
        data: { policy }
      });

    } catch (error: any) {
      console.error('Get policy error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get communication policy'
      });
    }
  }

  // ============================================
  // UPDATE POLICY
  // ============================================
  async updatePolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const updateData: UpdateCommPolicyData = req.body;

      // Validate name if provided
      if (updateData.name !== undefined && !isValidPolicyName(updateData.name)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_NAME
        });
      }

      // Validate status if provided
      if (updateData.status !== undefined && !isValidPolicyStatus(updateData.status)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_STATUS
        });
      }

      const policy = await CommPolicyService.updatePolicy(
        id,
        updateData,
        req.user.id
      );

      return res.status(200).json({
        success: true,
        data: { policy },
        message: 'Communication policy updated successfully'
      });

    } catch (error: any) {
      console.error('Update policy error:', error);

      if (error.message.includes(CommPolicyError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      if (error.message.includes('Cannot update')) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: error.message
        });
      }

      if (error.message.includes(CommPolicyError.NAME_EXISTS)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: CommPolicyError.NAME_EXISTS
        });
      }

      if (error.message.includes(CommPolicyError.INVALID_STRUCTURE)) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: CommPolicyError.INVALID_STRUCTURE
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to update communication policy'
      });
    }
  }

  // ============================================
  // DELETE POLICY
  // ============================================
  async deletePolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { permanent = 'false' } = req.query;

      const isPermanent = permanent === 'true';

      await CommPolicyService.deletePolicy(id, isPermanent, req.user.id);

      return res.status(200).json({
        success: true,
        message: `Communication policy ${isPermanent ? 'permanently deleted' : 'deleted'} successfully`
      });

    } catch (error: any) {
      console.error('Delete policy error:', error);

      if (error.message.includes(CommPolicyError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      if (error.message.includes(CommPolicyError.HAS_DEPENDENCIES)) {
        return res.status(400).json({
          success: false,
          error: 'BUSINESS_ERROR',
          message: CommPolicyError.HAS_DEPENDENCIES
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to delete communication policy'
      });
    }
  }

  // ============================================
  // ACTIVATE POLICY
  // ============================================
  async activatePolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const policy = await CommPolicyService.activatePolicy(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: { policy },
        message: 'Communication policy activated successfully'
      });

    } catch (error: any) {
      console.error('Activate policy error:', error);

      if (error.message.includes(CommPolicyError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to activate communication policy'
      });
    }
  }

  // ============================================
  // DEACTIVATE POLICY
  // ============================================
  async deactivatePolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const policy = await CommPolicyService.deactivatePolicy(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: { policy },
        message: 'Communication policy deactivated successfully'
      });

    } catch (error: any) {
      console.error('Deactivate policy error:', error);

      if (error.message.includes(CommPolicyError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to deactivate communication policy'
      });
    }
  }

  // ============================================
  // DEPRECATE POLICY
  // ============================================
  async deprecatePolicy(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;

      const policy = await CommPolicyService.deprecatePolicy(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: { policy },
        message: 'Communication policy deprecated successfully'
      });

    } catch (error: any) {
      console.error('Deprecate policy error:', error);

      if (error.message.includes(CommPolicyError.NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to deprecate communication policy'
      });
    }
  }

  // ============================================
  // GET STATISTICS
  // ============================================
  async getStats(_req: Request, res: Response) {
    try {
      const stats = await CommPolicyService.getStats();

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Get stats error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get statistics'
      });
    }
  }

  // ============================================
  // CHECK DEPENDENCIES
  // ============================================
  async checkDependencies(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const dependencies = await CommPolicyService.checkDependencies(id);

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

  // ============================================
  // GET LINKED ITEM TYPES
  // ============================================
  async getLinkedItemTypes(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const itemTypes = await CommPolicyService.getLinkedItemTypes(id);

      return res.status(200).json({
        success: true,
        data: {
          itemTypes: itemTypes
        }
      });

    } catch (error: any) {
      console.error('Get linked item types error:', error);
      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to get linked item types'
      });
    }
  }

  // ============================================
  // LINK TO ITEM TYPE
  // ============================================
  async linkToItemType(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { item_type_id, is_default, override_constraints } = req.body;

      // Validate required fields
      if (!item_type_id) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'item_type_id is required'
        });
      }

      const linkData: LinkItemTypeData = {
        item_type_id,
        is_default,
        override_constraints
      };

      await CommPolicyService.linkToItemType(id, linkData, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Communication policy linked to item type successfully'
      });

    } catch (error: any) {
      console.error('Link to item type error:', error);

      if (error.message.includes('not found') || error.message.includes('not active')) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: error.message
        });
      }

      if (error.message.includes(CommPolicyError.ALREADY_LINKED)) {
        return res.status(409).json({
          success: false,
          error: 'CONFLICT',
          message: CommPolicyError.ALREADY_LINKED
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to link communication policy'
      });
    }
  }

  // ============================================
  // UNLINK FROM ITEM TYPE
  // ============================================
  async unlinkFromItemType(req: Request, res: Response) {
    try {
      // Check user permissions
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: CommPolicyError.ADMIN_ONLY
        });
      }

      const { id } = req.params;
      const { item_type_id } = req.body;

      // Validate required fields
      if (!item_type_id) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'item_type_id is required'
        });
      }

      await CommPolicyService.unlinkFromItemType(id, item_type_id, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Communication policy unlinked from item type successfully'
      });

    } catch (error: any) {
      console.error('Unlink from item type error:', error);

      if (error.message.includes(CommPolicyError.LINK_NOT_FOUND)) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: CommPolicyError.LINK_NOT_FOUND
        });
      }

      return res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: 'Failed to unlink communication policy'
      });
    }
  }
}

// Export singleton instance
export default new CommPolicyController();