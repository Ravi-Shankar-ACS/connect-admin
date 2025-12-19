import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiLimiter } from './middleware/rateLimit.middleware';
import authRoutes from './routes/auth.routes';
import vendorRoutes from './routes/vendor.routes';
import parameterRoutes from './routes/parameter.routes'; // NEW IMPORT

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
        service: 'Authentication API',
        version: '1.0.0',
      });
    });

    // API routes
    this.app.use('/api/auth', authRoutes);
    
    // Vendor routes
    this.app.use('/api/vendors', vendorRoutes);

    // Parameter routes - ADD THIS LINE
    this.app.use('/api/parameters', parameterRoutes);

    // 404 handler
    this.app.use('*', (_req: Request, res: Response) => {
      res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Endpoint not found',
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Server error:', err);
      
      res.status(500).json({
        error: 'SERVER_ERROR',
        message: process.env.NODE_ENV === 'development' 
          ? err.message 
          : 'Internal server error',
      });
    });
  }
}

export default new App().app;