import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import type { 
  LoginRequest, 
  RefreshTokenRequest, 
  LogoutRequest, 
  AuthResponse 
} from '../types/express';

export class AuthController {
  static async login(req: Request<{}, {}, LoginRequest>, res: Response<AuthResponse>): Promise<Response> {
    try {
      const { email, password, rememberMe = false } = req.body;
      
      // Basic validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Email and password are required',
        });
      }

      const result = await AuthService.login(
        email, 
        password, 
        rememberMe,
        req.headers['user-agent'],
        req.ip
      );

      return res.json({
        success: true,
        data: result,
      });

    } catch (error: any) {
      console.error('Login error:', error.message);
      
      switch (error.message) {
        case 'INVALID_CREDENTIALS':
          return res.status(401).json({
            success: false,
            error: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password',
          });
        case 'USER_INACTIVE':
          return res.status(401).json({
            success: false,
            error: 'USER_INACTIVE',
            message: 'Account is disabled',
          });
        default:
          return res.status(500).json({
            success: false,
            error: 'LOGIN_FAILED',
            message: 'Login failed. Please try again.',
          });
      }
    }
  }

  static async refreshToken(
    req: Request<{}, {}, RefreshTokenRequest>, 
    res: Response<AuthResponse>
  ): Promise<Response> {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Refresh token is required',
        });
      }

      const result = await AuthService.refreshToken(refreshToken);
      
      return res.json({
        success: true,
        data: result,
      });

    } catch (error: any) {
      console.error('Refresh token error:', error.message);
      
      if (error.message === 'INVALID_REFRESH_TOKEN') {
        return res.status(401).json({
          success: false,
          error: 'INVALID_REFRESH_TOKEN',
          message: 'Invalid or expired refresh token',
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'REFRESH_FAILED',
        message: 'Token refresh failed',
      });
    }
  }

  static async logout(
    req: Request<{}, {}, LogoutRequest>, 
    res: Response<AuthResponse>
  ): Promise<Response> {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'Refresh token is required',
        });
      }

      await AuthService.logout(refreshToken);
      
      return res.json({
        success: true,
        message: 'Logged out successfully',
      });

    } catch (error: any) {
      console.error('Logout error:', error);
      return res.status(500).json({
        success: false,
        error: 'LOGOUT_FAILED',
        message: 'Logout failed',
      });
    }
  }
}