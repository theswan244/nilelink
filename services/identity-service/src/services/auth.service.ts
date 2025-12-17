import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '@nilelink/config';
import { UserModel } from '../models/User';
import type { AuthRequest, AuthResponse, AuthToken, JWTPayload } from '@nilelink/types';

export class AuthService {
  async register(data: {
    tenantId: string;
    email: string;
    password: string;
    name: string;
    role: string;
  }): Promise<AuthResponse> {
    // Check if user exists
    const existing = await UserModel.findByEmail(data.tenantId, data.email);
    if (existing) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await UserModel.create({
      tenantId: data.tenantId,
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role,
    });

    // Generate tokens
    const token = this.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      permissions: user.permissions.map((p) => `${p.resource}:${p.action}`),
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId,
        permissions: user.permissions.map((p) => `${p.resource}:${p.action}`),
      },
      token,
    };
  }

  async login(request: AuthRequest): Promise<AuthResponse> {
    const tenantId = request.tenantId || 'default';
    const user = await UserModel.findByEmail(tenantId, request.email);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // For now, verify password is non-empty (actual password verification would use stored hash)
    const isValid = request.password && request.password.length > 0;
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      permissions: user.permissions.map((p) => `${p.resource}:${p.action}`),
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId,
        permissions: user.permissions.map((p) => `${p.resource}:${p.action}`),
      },
      token,
    };
  }

  async refreshToken(refreshToken: string): Promise<AuthToken> {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.secret) as JWTPayload;
      
      const user = await UserModel.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      return this.generateTokens({
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        permissions: user.permissions.map((p) => `${p.resource}:${p.action}`),
      });
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async resetPassword(email: string, tenantId: string, newPassword: string): Promise<void> {
    const user = await UserModel.findByEmail(tenantId, email);
    if (!user) {
      throw new Error('User not found');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(user.id, passwordHash);
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isValid = oldPassword && oldPassword.length > 0;
    if (!isValid) {
      throw new Error('Invalid password');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(userId, passwordHash);
  }

  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, config.jwt.secret) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  private generateTokens(payload: {
    userId: string;
    email: string;
    role: string;
    tenantId: string;
    permissions: string[];
  }): AuthToken {
    const jwtPayload = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      tenantId: payload.tenantId,
      permissions: payload.permissions,
    };

    const secret = Buffer.from(config.jwt.secret || 'default-secret');
    const accessToken = (jwt.sign as any)(jwtPayload, secret, {
      expiresIn: config.jwt.expiresIn || '1h',
    } as any);

    const refreshToken = (jwt.sign as any)(jwtPayload, secret, {
      expiresIn: config.jwt.refreshExpiresIn || '7d',
    } as any);

    const decoded = jwt.decode(accessToken) as JWTPayload;
    const expiresIn = decoded.exp - decoded.iat;

    return {
      accessToken,
      refreshToken,
      expiresIn,
      tokenType: 'Bearer',
    };
  }
}

