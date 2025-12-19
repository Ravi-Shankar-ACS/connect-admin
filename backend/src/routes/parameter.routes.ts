// parameter.routes.ts
// API routes for parameter management - matches vendor.routes.ts patterns

import { Router } from 'express';
import ParameterController from '../controllers/parameter.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// ============================================
// ROUTE MIDDLEWARE CONFIGURATION
// ============================================

// Apply authentication to all parameter routes
router.use(authenticate);

// ============================================
// PUBLIC ROUTES (Authenticated but not role-restricted)
// ============================================

/**
 * @route   GET /api/parameters
 * @desc    Get all parameters (paginated/filtered)
 * @access  Authenticated users
 */
router.get('/', apiLimiter, ParameterController.getAllParameters);

/**
 * @route   GET /api/parameters/:id
 * @desc    Get parameter by ID
 * @access  Authenticated users
 */
router.get('/:id', apiLimiter, ParameterController.getParameter);

/**
 * @route   GET /api/parameters/:id/vendors
 * @desc    Get vendors linked to parameter
 * @access  Authenticated users
 */
router.get('/:id/vendors', apiLimiter, ParameterController.getLinkedVendors);

/**
 * @route   GET /api/parameters/key/:key/validate
 * @desc    Validate parameter key availability
 * @access  Authenticated users
 */
router.get('/key/:key/validate', apiLimiter, ParameterController.validateParameterKey);

// ============================================
// ADMIN-ONLY ROUTES
// ============================================

// Apply admin role check middleware to all admin routes
router.use(requireRole('admin'));

/**
 * @route   POST /api/parameters
 * @desc    Create new parameter
 * @access  Admin only
 */
router.post('/', apiLimiter, ParameterController.createParameter);

/**
 * @route   PUT /api/parameters/:id
 * @desc    Update parameter
 * @access  Admin only
 */
router.put('/:id', apiLimiter, ParameterController.updateParameter);

/**
 * @route   DELETE /api/parameters/:id
 * @desc    Delete parameter (soft delete by default)
 * @query   permanent=true for hard delete
 * @access  Admin only
 */
router.delete('/:id', apiLimiter, ParameterController.deleteParameter);

/**
 * @route   POST /api/parameters/:id/deactivate
 * @desc    Deactivate parameter (set status to inactive)
 * @access  Admin only
 */
router.post('/:id/deactivate', apiLimiter, ParameterController.deactivateParameter);

/**
 * @route   POST /api/parameters/:id/activate
 * @desc    Activate parameter (set status to active)
 * @access  Admin only
 */
router.post('/:id/activate', apiLimiter, ParameterController.activateParameter);

/**
 * @route   POST /api/parameters/:id/clone
 * @desc    Clone parameter
 * @access  Admin only
 */
router.post('/:id/clone', apiLimiter, ParameterController.cloneParameter);

/**
 * @route   GET /api/parameters/stats/all
 * @desc    Get parameter statistics
 * @access  Admin only
 */
router.get('/stats/all', apiLimiter, ParameterController.getParameterStats);

/**
 * @route   GET /api/parameters/:id/dependencies
 * @desc    Check parameter dependencies
 * @access  Admin only
 */
router.get('/:id/dependencies', apiLimiter, ParameterController.checkDependencies);

/**
 * @route   POST /api/parameters/:id/link-vendor
 * @desc    Link parameter to vendor
 * @access  Admin only
 */
router.post('/:id/link-vendor', apiLimiter, ParameterController.linkToVendor);

/**
 * @route   POST /api/parameters/:id/unlink-vendor
 * @desc    Unlink parameter from vendor
 * @access  Admin only
 */
router.post('/:id/unlink-vendor', apiLimiter, ParameterController.unlinkFromVendor);

// ============================================
// ROUTE SUMMARY (for documentation)
// ============================================

/**
 * @summary Parameter Management API Routes
 * 
 * Authentication: All routes require JWT token (Bearer <token>)
 * 
 * PUBLIC ROUTES (Authenticated):
 *   GET    /api/parameters                    # List all parameters
 *   GET    /api/parameters/:id               # Get parameter by ID
 *   GET    /api/parameters/:id/vendors       # Get linked vendors
 *   GET    /api/parameters/key/:key/validate # Validate key
 * 
 * ADMIN-ONLY ROUTES:
 *   POST   /api/parameters                   # Create parameter
 *   PUT    /api/parameters/:id               # Update parameter
 *   DELETE /api/parameters/:id               # Delete (soft/hard)
 *   POST   /api/parameters/:id/deactivate    # Deactivate
 *   POST   /api/parameters/:id/activate      # Activate
 *   POST   /api/parameters/:id/clone         # Clone
 *   GET    /api/parameters/stats/all         # Statistics
 *   GET    /api/parameters/:id/dependencies  # Check dependencies
 *   POST   /api/parameters/:id/link-vendor   # Link to vendor
 *   POST   /api/parameters/:id/unlink-vendor # Unlink from vendor
 * 
 * Query Parameters for GET /api/parameters:
 *   page (default: 1)
 *   limit (default: 25, max: 100)
 *   status (filter: active/inactive)
 *   variable_type (filter by type)
 *   search (search in name/key/validation_rules)
 *   sortBy (name/created_at/updated_at/key)
 *   sortOrder (asc/desc)
 * 
 * Delete Options:
 *   DELETE /api/parameters/:id               # Soft delete (default)
 *   DELETE /api/parameters/:id?permanent=true # Permanent delete
 */

export default router;