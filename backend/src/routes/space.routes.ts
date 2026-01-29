// src/routes/space.routes.ts
import { Router } from 'express';
import SpaceController from '../controllers/space.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// Apply authentication to all space routes
router.use(authenticate);

// ========== PUBLIC ROUTES (Authenticated but not role-restricted) ==========
router.get('/', apiLimiter, SpaceController.getAllSpaces);
router.get('/:id', apiLimiter, SpaceController.getSpace);
router.get('/:id/rooms', apiLimiter, SpaceController.getSpaceRooms);
router.get('/by-project/:projectId', apiLimiter, SpaceController.getSpacesByProject);

// ========== ADMIN-ONLY ROUTES ==========
router.use(requireRole('admin'));

router.post('/', apiLimiter, SpaceController.createSpace);
router.put('/:id', apiLimiter, SpaceController.updateSpace);
router.delete('/:id', apiLimiter, SpaceController.deleteSpace);
router.post('/:id/activate', apiLimiter, SpaceController.activateSpace);
router.post('/:id/deactivate', apiLimiter, SpaceController.deactivateSpace);
router.get('/stats/all', apiLimiter, SpaceController.getSpaceStats);
router.get('/:id/dependencies', apiLimiter, SpaceController.getSpaceDependencies);

export default router;