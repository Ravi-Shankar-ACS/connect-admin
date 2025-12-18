import jwt, { SignOptions, Secret } from 'jsonwebtoken'
import crypto from 'crypto'

export interface JWTPayload {
  userId: string
  email: string
  role: string
  type: string
  iat?: number
  exp?: number
}

export class JWTUtil {
  private static readonly secret: Secret =
    process.env.JWT_SECRET ?? 'default-secret'

  private static readonly accessTokenOptions: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '24h') as SignOptions['expiresIn'],
  }

  static generateAccessToken(
    payload: Omit<JWTPayload, 'iat' | 'exp'>
  ): string {
    return jwt.sign(payload, this.secret, this.accessTokenOptions)
  }

  static generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex')
  }

  static verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.secret) as JWTPayload
    } catch {
      return null
    }
  }

  static decodeToken(token: string): JWTPayload | null {
    return jwt.decode(token) as JWTPayload | null
  }

  static generateTokenPayload(user: {
    id: string
    email: string
    role?: string
  }): Omit<JWTPayload, 'iat' | 'exp'> {
    return {
      userId: user.id,
      email: user.email,
      role: user.role ?? 'user',
      type: 'access',
    }
  }
}
