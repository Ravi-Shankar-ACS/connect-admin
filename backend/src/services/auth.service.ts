import db from '../config/database';
import { PasswordUtil } from '../utils/password.util';
import { JWTUtil } from '../utils/jwt.util';
import type { UserData, TokenData } from '../types/express';

export interface LoginResult {
  user: UserData;
  tokens: TokenData;
}

export class AuthService {
  static async login(
    email: string,
    password: string,
    rememberMe: boolean = false,
    userAgent?: string,
    ipAddress?: string
  ): Promise<LoginResult> {
    // Find user
    const userQuery = 'SELECT * FROM users WHERE email = $1';
    const userResult = await db.query(userQuery, [email]);
    
    if (userResult.rows.length === 0) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const user = userResult.rows[0];

    // Check if user is active
    if (!user.is_active) {
      throw new Error('USER_INACTIVE');
    }

    // Verify password
    const isValidPassword = await PasswordUtil.comparePassword(password, user.password_hash);
    if (!isValidPassword) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Generate tokens
    const tokenPayload = JWTUtil.generateTokenPayload({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    
    const accessToken = JWTUtil.generateAccessToken(tokenPayload);
    const refreshToken = JWTUtil.generateRefreshToken();
    
    // Calculate expiry times
    const accessExpiry = new Date();
    accessExpiry.setHours(accessExpiry.getHours() + 24);
    
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + (rememberMe ? 30 : 7));

    // Create session
    const sessionQuery = `
      INSERT INTO sessions 
      (user_id, access_token, refresh_token, user_agent, ip_address, expires_at, refresh_expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `;
    
    await db.query(sessionQuery, [
      user.id,
      accessToken,
      refreshToken,
      userAgent,
      ipAddress,
      accessExpiry,
      refreshExpiry,
    ]);

    // Update user login info
    const updateUserQuery = `
      UPDATE users 
      SET last_login_at = NOW(), 
          login_count = login_count + 1,
          updated_at = NOW()
      WHERE id = $1
    `;
    
    await db.query(updateUserQuery, [user.id]);

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
        accessExpiresAt: accessExpiry,
        refreshExpiresAt: refreshExpiry,
      },
    };
  }

  static async refreshToken(refreshToken: string): Promise<{ accessToken: string; expiresAt: Date }> {
    // Find active session
    const sessionQuery = `
      SELECT s.*, u.email, u.role 
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.refresh_token = $1 
      AND s.is_active = true 
      AND s.refresh_expires_at > NOW()
      AND u.is_active = true
    `;
    
    const sessionResult = await db.query(sessionQuery, [refreshToken]);
    
    if (sessionResult.rows.length === 0) {
      throw new Error('INVALID_REFRESH_TOKEN');
    }

    const session = sessionResult.rows[0];
    const user = { id: session.user_id, email: session.email, role: session.role };

    // Generate new access token
    const tokenPayload = JWTUtil.generateTokenPayload(user);
    const newAccessToken = JWTUtil.generateAccessToken(tokenPayload);
    
    // Update access token in session
    const newAccessExpiry = new Date();
    newAccessExpiry.setHours(newAccessExpiry.getHours() + 24);

    await db.query(
      'UPDATE sessions SET access_token = $1, expires_at = $2, updated_at = NOW() WHERE id = $3',
      [newAccessToken, newAccessExpiry, session.id]
    );

    return {
      accessToken: newAccessToken,
      expiresAt: newAccessExpiry,
    };
  }

  static async logout(refreshToken: string): Promise<{ success: boolean }> {
    // Mark session as inactive
    await db.query(
      'UPDATE sessions SET is_active = false, updated_at = NOW() WHERE refresh_token = $1',
      [refreshToken]
    );
    
    return { success: true };
  }
}