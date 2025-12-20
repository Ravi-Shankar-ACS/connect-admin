// src/routes/commPolicy.routes.ts
// API routes for communication policy management

import { Router } from 'express';
import CommPolicyController from '../controllers/commPolicy.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// ============================================
// ROUTE MIDDLEWARE CONFIGURATION
// ============================================

// Apply authentication to all communication policy routes
router.use(authenticate);

// ============================================
// PUBLIC ROUTES (Authenticated but not role-restricted)
// ============================================

/**
 * @route   GET /api/comm-policies
 * @desc    Get all communication policies (paginated/filtered)
 * @access  Authenticated users
 */
router.get('/', apiLimiter, CommPolicyController.getAllPolicies);

/**
 * @route   GET /api/comm-policies/:id
 * @desc    Get communication policy by ID
 * @access  Authenticated users
 */
router.get('/:id', apiLimiter, CommPolicyController.getPolicy);

/**
 * @route   GET /api/comm-policies/:id/item-types
 * @desc    Get item types linked to policy
 * @access  Authenticated users
 */
router.get('/:id/item-types', apiLimiter, CommPolicyController.getLinkedItemTypes);

/**
 * @route   GET /api/comm-policies/:id/dependencies
 * @desc    Check policy dependencies
 * @access  Authenticated users
 */
router.get('/:id/dependencies', apiLimiter, CommPolicyController.checkDependencies);

// ============================================
// ADMIN-ONLY ROUTES
// ============================================

// Apply admin role check middleware to all routes below
router.use(requireRole('admin'));

/**
 * @route   POST /api/comm-policies
 * @desc    Create new communication policy
 * @access  Admin only
 */
router.post('/', apiLimiter, CommPolicyController.createPolicy);

/**
 * @route   PUT /api/comm-policies/:id
 * @desc    Update communication policy
 * @access  Admin only
 */
router.put('/:id', apiLimiter, CommPolicyController.updatePolicy);

/**
 * @route   DELETE /api/comm-policies/:id
 * @desc    Delete communication policy (soft delete by default)
 * @access  Admin only
 * @query   permanent=true for permanent deletion
 */
router.delete('/:id', apiLimiter, CommPolicyController.deletePolicy);

/**
 * @route   POST /api/comm-policies/:id/activate
 * @desc    Activate communication policy
 * @access  Admin only
 */
router.post('/:id/activate', apiLimiter, CommPolicyController.activatePolicy);

/**
 * @route   POST /api/comm-policies/:id/deactivate
 * @desc    Deactivate communication policy
 * @access  Admin only
 */
router.post('/:id/deactivate', apiLimiter, CommPolicyController.deactivatePolicy);

/**
 * @route   POST /api/comm-policies/:id/deprecate
 * @desc    Deprecate communication policy
 * @access  Admin only
 */
router.post('/:id/deprecate', apiLimiter, CommPolicyController.deprecatePolicy);

/**
 * @route   GET /api/comm-policies/stats/all
 * @desc    Get communication policy statistics
 * @access  Admin only
 */
router.get('/stats/all', apiLimiter, CommPolicyController.getStats);

/**
 * @route   POST /api/comm-policies/:id/link-item-type
 * @desc    Link policy to item type
 * @access  Admin only
 */
router.post('/:id/link-item-type', apiLimiter, CommPolicyController.linkToItemType);

/**
 * @route   POST /api/comm-policies/:id/unlink-item-type
 * @desc    Unlink policy from item type
 * @access  Admin only
 */
router.post('/:id/unlink-item-type', apiLimiter, CommPolicyController.unlinkFromItemType);

// ============================================
// ROUTE SUMMARY (for documentation)
// ============================================

/**
 * @summary Communication Policy Management API Routes
 * 
 * Authentication: All routes require JWT token (Bearer <token>)
 * 
 * PUBLIC ROUTES (Authenticated):
 *   GET    /api/comm-policies                    # List all policies
 *   GET    /api/comm-policies/:id                # Get policy by ID
 *   GET    /api/comm-policies/:id/item-types     # Get linked item types
 *   GET    /api/comm-policies/:id/dependencies   # Check dependencies
 * 
 * ADMIN-ONLY ROUTES:
 *   POST   /api/comm-policies                    # Create policy
 *   PUT    /api/comm-policies/:id                # Update policy
 *   DELETE /api/comm-policies/:id                # Delete (soft/hard)
 *   POST   /api/comm-policies/:id/activate       # Activate
 *   POST   /api/comm-policies/:id/deactivate     # Deactivate
 *   POST   /api/comm-policies/:id/deprecate      # Deprecate
 *   GET    /api/comm-policies/stats/all          # Statistics
 *   POST   /api/comm-policies/:id/link-item-type # Link to item type
 *   POST   /api/comm-policies/:id/unlink-item-type # Unlink from item type
 * 
 * Query Parameters for GET /api/comm-policies:
 *   page (default: 1)
 *   limit (default: 25, max: 100)
 *   status (filter: Draft/Active/Deprecated)
 *   protocol (filter: MQTT/HTTP/WebSocket/TCP)
 *   centric_type (filter: TOPIC/PAYLOAD)
 *   search (search in name/description/group_name)
 *   sortBy (name/created_at/updated_at/status/protocol)
 *   sortOrder (asc/desc)
 * 
 * Delete Options:
 *   DELETE /api/comm-policies/:id                # Soft delete (default)
 *   DELETE /api/comm-policies/:id?permanent=true # Permanent delete
 */

export default router;