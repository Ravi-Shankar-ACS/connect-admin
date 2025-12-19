// src/routes/item-type.routes.ts

import { Router } from 'express';
import ItemTypeController from '../controllers/item-type.controller';
import { authenticate } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// ============================================
// ALL ROUTES REQUIRE AUTHENTICATION
// ============================================
router.use(authenticate);

// ============================================
// PUBLIC ROUTES (Authenticated Users)
// ============================================

/**
 * @route   GET /api/item-types
 * @desc    Get all item types with pagination and filters
 * @query   page, limit, status, vendor_id, search, sortBy, sortOrder
 * @access  Authenticated
 */
router.get('/', ItemTypeController.getAllItemTypes.bind(ItemTypeController));

/**
 * @route   GET /api/item-types/:id
 * @desc    Get item type by ID with full details
 * @access  Authenticated
 */
router.get('/:id', ItemTypeController.getItemTypeById.bind(ItemTypeController));

/**
 * @route   GET /api/item-types/:id/parameters
 * @desc    Get linked parameters for an item type
 * @access  Authenticated
 */
router.get('/:id/parameters', ItemTypeController.getLinkedParameters.bind(ItemTypeController));

// ============================================
// ADMIN-ONLY ROUTES
// ============================================

/**
 * @route   POST /api/item-types
 * @desc    Create new item type
 * @body    { name, vendor_id, description?, image_url?, synonyms?, parameters? }
 * @access  Admin only
 */
router.post('/', apiLimiter, ItemTypeController.createItemType.bind(ItemTypeController));

/**
 * @route   PUT /api/item-types/:id
 * @desc    Update item type (respects locked status)
 * @body    { name?, description?, image_url?, synonyms?, status? }
 * @access  Admin only
 */
router.put('/:id', apiLimiter, ItemTypeController.updateItemType.bind(ItemTypeController));

/**
 * @route   DELETE /api/item-types/:id
 * @desc    Delete item type (soft delete by default)
 * @query   permanent=true for hard delete
 * @access  Admin only
 */
router.delete('/:id', apiLimiter, ItemTypeController.deleteItemType.bind(ItemTypeController));

/**
 * @route   POST /api/item-types/:id/deactivate
 * @desc    Deactivate item type
 * @access  Admin only
 */
router.post('/:id/deactivate', apiLimiter, ItemTypeController.deactivateItemType.bind(ItemTypeController));

/**
 * @route   POST /api/item-types/:id/activate
 * @desc    Activate item type
 * @access  Admin only
 */
router.post('/:id/activate', apiLimiter, ItemTypeController.activateItemType.bind(ItemTypeController));

/**
 * @route   GET /api/item-types/stats/all
 * @desc    Get item type statistics
 * @access  Admin only
 */
router.get('/stats/all', ItemTypeController.getItemTypeStats.bind(ItemTypeController));

/**
 * @route   GET /api/item-types/:id/dependencies
 * @desc    Check if item type has dependencies (items)
 * @access  Admin only
 */
router.get('/:id/dependencies', ItemTypeController.checkDependencies.bind(ItemTypeController));

/**
 * @route   POST /api/item-types/:id/parameters
 * @desc    Link parameters to item type
 * @body    { parameters: [{ parameter_id, is_required?, default_value?, display_order? }] }
 * @access  Admin only
 */
router.post('/:id/parameters', apiLimiter, ItemTypeController.linkParameters.bind(ItemTypeController));

/**
 * @route   DELETE /api/item-types/:id/parameters/:parameterId
 * @desc    Unlink parameter from item type
 * @access  Admin only
 */
router.delete('/:id/parameters/:parameterId', apiLimiter, ItemTypeController.unlinkParameter.bind(ItemTypeController));

// ============================================
// ROUTE SUMMARY
// ============================================

/**
 * @summary Item Type Management API Routes
 * 
 * Authentication: All routes require JWT token (Bearer <token>)
 * 
 * PUBLIC ROUTES (Authenticated):
 *   GET    /api/item-types                    # List all item types
 *   GET    /api/item-types/:id                # Get item type by ID
 *   GET    /api/item-types/:id/parameters     # Get linked parameters
 * 
 * ADMIN-ONLY ROUTES:
 *   POST   /api/item-types                    # Create item type
 *   PUT    /api/item-types/:id                # Update item type
 *   DELETE /api/item-types/:id                # Delete (soft/hard)
 *   POST   /api/item-types/:id/deactivate     # Deactivate
 *   POST   /api/item-types/:id/activate       # Activate
 *   GET    /api/item-types/stats/all          # Statistics
 *   GET    /api/item-types/:id/dependencies   # Check dependencies
 *   POST   /api/item-types/:id/parameters     # Link parameters
 *   DELETE /api/item-types/:id/parameters/:parameterId  # Unlink parameter
 * 
 * Query Parameters for GET /api/item-types:
 *   page (default: 1)
 *   limit (default: 25, max: 100)
 *   status (filter: active/inactive/locked/all)
 *   vendor_id (filter by vendor)
 *   search (search in name/description/vendor)
 *   sortBy (name/created_at/updated_at)
 *   sortOrder (asc/desc)
 * 
 * Delete Options:
 *   DELETE /api/item-types/:id                    # Soft delete (default)
 *   DELETE /api/item-types/:id?permanent=true     # Permanent delete
 * 
 * Business Rules:
 *   - Vendor required at creation
 *   - Parameters optional at creation (Model-B)
 *   - Auto-locks when items created
 *   - Locked item types: name changes blocked
 *   - Delete blocked if items exist
 *   - Deactivate always allowed
 */

export default router;