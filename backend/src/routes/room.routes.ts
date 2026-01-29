// src/routes/room.routes.ts
import { Router } from 'express';
import RoomController from '../controllers/room.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// Apply authentication to all room routes
router.use(authenticate);

// ========== PUBLIC ROUTES (Authenticated but not role-restricted) ==========
router.get('/', apiLimiter, RoomController.getAllRooms);
router.get('/:id', apiLimiter, RoomController.getRoom);
router.get('/:id/hierarchy', apiLimiter, RoomController.getRoomHierarchy);
router.get('/by-space/:spaceId', apiLimiter, RoomController.getRoomsBySpace);

// ========== ADMIN-ONLY ROUTES ==========
router.use(requireRole('admin'));

router.post('/', apiLimiter, RoomController.createRoom);
router.put('/:id', apiLimiter, RoomController.updateRoom);
router.delete('/:id', apiLimiter, RoomController.deleteRoom);
router.post('/:id/activate', apiLimiter, RoomController.activateRoom);
router.post('/:id/deactivate', apiLimiter, RoomController.deactivateRoom);
router.get('/stats/all', apiLimiter, RoomController.getRoomStats);
router.get('/:id/dependencies', apiLimiter, RoomController.getRoomDependencies);

export default router;