import { Request, Response, NextFunction } from 'express';
import { JWTUtil } from '../utils/jwt.util';
import db from '../config/database';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<Response | void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'UNAUTHORIZED',
        message: 'No token provided' 
      });
    }

    const token = authHeader.split(' ')[1];
    
    // Check if session is active in database
    const sessionQuery = `
      SELECT s.*, u.email, u.full_name, u.role, u.is_active as user_active 
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.access_token = $1 
      AND s.is_active = true 
      AND s.expires_at > NOW()
      AND u.is_active = true
    `;
    
    const sessionResult = await db.query(sessionQuery, [token]);
    
    if (sessionResult.rows.length === 0) {
      return res.status(401).json({ 
        error: 'INVALID_SESSION',
        message: 'Session expired or invalid' 
      });
    }

    // Verify JWT token
    const decoded = JWTUtil.verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ 
        error: 'INVALID_TOKEN',
        message: 'Invalid token' 
      });
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      session: sessionResult.rows[0],
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ 
      error: 'AUTH_ERROR',
      message: 'Authentication failed' 
    });
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): Response | void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'FORBIDDEN',
        message: 'Insufficient permissions' 
      });
    }
    next();
  };
};