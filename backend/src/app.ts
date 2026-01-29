import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiLimiter } from './middleware/rateLimit.middleware';
import authRoutes from './routes/auth.routes';
import vendorRoutes from './routes/vendor.routes';
import parameterRoutes from './routes/parameter.routes';
import itemTypeRoutes from './routes/item-type.routes';
import commPolicyRoutes from './routes/commPolicy.routes';
import projectRoutes from './routes/project.routes'; // ⭐ NEW
import spaceRoutes from './routes/space.routes'; // ⭐ NEW
import roomRoutes from './routes/room.routes'; // ⭐ NEW

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // Security middleware
    this.app.use(helmet());

    // CORS configuration - UPDATED for frontend
    this.app.use(
      cors({
        origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      })
    );

    // Body parsing middleware
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Apply rate limiting to all routes
    this.app.use(apiLimiter);
  }

  private initializeRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        service: 'Device Management API',
        version: '1.0.0',
        modules: {
          authentication: 'active',
          vendors: 'active',
          parameters: 'active',
          itemTypes: 'active',
          communicationPolicies: 'active',
          projects: 'active', // ⭐ NEW
          spaces: 'active', // ⭐ NEW
          rooms: 'active', // ⭐ NEW
        }
      });
    });

    // ============================================
    // API ROUTES
    // ============================================
    
    // Authentication
    this.app.use('/api/auth', authRoutes);
    
    // Vendor Management
    this.app.use('/api/vendors', vendorRoutes);

    // Parameter Management
    this.app.use('/api/parameters', parameterRoutes);

    // Item Type Management
    this.app.use('/api/item-types', itemTypeRoutes);

    // Communication Policy Management
    this.app.use('/api/comm-policies', commPolicyRoutes);

    // ============================================
    // HIERARCHY MANAGEMENT (Project → Space → Room)
    // ============================================
    
    // Project Management ⭐ NEW
    this.app.use('/api/projects', projectRoutes);

    // Space Management ⭐ NEW
    this.app.use('/api/spaces', spaceRoutes);

    // Room Management ⭐ NEW
    this.app.use('/api/rooms', roomRoutes);

    // ============================================
    // 404 HANDLER
    // ============================================
    this.app.use('*', (_req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: 'Endpoint not found',
        hint: 'Check API documentation for available endpoints'
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Server error:', err);
      
      res.status(500).json({
        success: false,
        error: 'SERVER_ERROR',
        message: process.env.NODE_ENV === 'development' 
          ? err.message 
          : 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
      });
    });
  }
}

export default new App().app;