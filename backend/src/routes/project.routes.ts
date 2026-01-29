// src/routes/project.routes.ts
import { Router } from 'express';
import ProjectController from '../controllers/project.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// Apply authentication to all project routes
router.use(authenticate);

// ========== PUBLIC ROUTES (Authenticated but not role-restricted) ==========
router.get('/', apiLimiter, ProjectController.getAllProjects);
router.get('/:id', apiLimiter, ProjectController.getProject);
router.get('/:id/spaces', apiLimiter, ProjectController.getProjectSpaces);
router.get('/:id/hierarchy', apiLimiter, ProjectController.getProjectHierarchy);

// ========== ADMIN-ONLY ROUTES ==========
router.use(requireRole('admin'));

router.post('/', apiLimiter, ProjectController.createProject);
router.put('/:id', apiLimiter, ProjectController.updateProject);
router.delete('/:id', apiLimiter, ProjectController.deleteProject);
router.post('/:id/activate', apiLimiter, ProjectController.activateProject);
router.post('/:id/deactivate', apiLimiter, ProjectController.deactivateProject);
router.get('/stats/all', apiLimiter, ProjectController.getProjectStats);
router.get('/:id/dependencies', apiLimiter, ProjectController.getProjectDependencies);

export default router;