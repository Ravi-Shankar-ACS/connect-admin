import { Router } from 'express';
import VendorController from '../controllers/vendor.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// Apply authentication to all vendor routes
router.use(authenticate);

// ========== PUBLIC ROUTES (Authenticated but not role-restricted) ==========

// GET /api/vendors - Get all vendors (any authenticated user can view)
router.get('/', apiLimiter, VendorController.getAllVendors);

// GET /api/vendors/:id - Get vendor by ID (any authenticated user can view)
router.get('/:id', apiLimiter, VendorController.getVendor);

// ✅ FIX: MOVED THIS BEFORE requireRole('admin')
// GET /api/vendors/:id/parameters - Get parameters linked to vendor
router.get('/:id/parameters', apiLimiter, VendorController.getVendorParameters);

// ========== ADMIN-ONLY ROUTES ==========

// Apply admin role check middleware to all routes below this point
router.use(requireRole('admin'));

// POST /api/vendors - Create new vendor (admin only)
router.post('/', apiLimiter, VendorController.createVendor);

// PUT /api/vendors/:id - Update vendor (admin only)
router.put('/:id', apiLimiter, VendorController.updateVendor);

// DELETE /api/vendors/:id - Delete vendor (admin only)
router.delete('/:id', apiLimiter, VendorController.deleteVendor);

// POST /api/vendors/:id/deactivate - Deactivate vendor (admin only)
router.post('/:id/deactivate', apiLimiter, VendorController.deactivateVendor);

// POST /api/vendors/:id/activate - Activate vendor (admin only)
router.post('/:id/activate', apiLimiter, VendorController.activateVendor);

// GET /api/vendors/stats - Get vendor statistics (admin only)
router.get('/stats/all', apiLimiter, VendorController.getVendorStats);

// GET /api/vendors/:id/dependencies - Get vendor dependencies (admin only)
router.get('/:id/dependencies', apiLimiter, VendorController.getVendorDependencies);

// ========== VENDOR AUTH CONFIG ROUTES (Admin only) ==========

// GET /api/vendors/:id/auth-config - Get vendor auth config (admin only)
router.get('/:id/auth-config', apiLimiter, VendorController.getVendorAuthConfig);

// POST /api/vendors/:id/auth-config - Save vendor auth config (admin only)
router.post('/:id/auth-config', apiLimiter, VendorController.saveVendorAuthConfig);

export default router;