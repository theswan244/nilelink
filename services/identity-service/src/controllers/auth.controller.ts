import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AppError } from '@nilelink/shared';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, name, role, tenantId } = req.body;

      if (!email || !password || !name || !role) {
        throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
      }

      const result = await authService.register({
        tenantId: tenantId || 'default',
        email,
        password,
        name,
        role,
      });

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: error instanceof Error ? error.message : 'Unknown error',
          },
        });
      }
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, tenantId } = req.body;

      if (!email || !password) {
        throw new AppError('VALIDATION_ERROR', 'Email and password are required', 400);
      }

      const result = await authService.login({
        email,
        password,
        tenantId,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      } else {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_ERROR',
            message: error instanceof Error ? error.message : 'Invalid credentials',
          },
        });
      }
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('VALIDATION_ERROR', 'Refresh token is required', 400);
      }

      const token = await authService.refreshToken(refreshToken);

      res.json({
        success: true,
        data: token,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: {
          code: 'AUTH_ERROR',
          message: error instanceof Error ? error.message : 'Invalid refresh token',
        },
      });
    }
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, tenantId, newPassword } = req.body;

      if (!email || !newPassword) {
        throw new AppError('VALIDATION_ERROR', 'Email and new password are required', 400);
      }

      await authService.resetPassword(email, tenantId || 'default', newPassword);

      res.json({
        success: true,
        message: 'Password reset successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'RESET_ERROR',
          message: error instanceof Error ? error.message : 'Failed to reset password',
        },
      });
    }
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        throw new AppError('VALIDATION_ERROR', 'Old and new passwords are required', 400);
      }

      await authService.changePassword(userId, oldPassword, newPassword);

      res.json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'CHANGE_PASSWORD_ERROR',
          message: error instanceof Error ? error.message : 'Failed to change password',
        },
      });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    // In a production system, you would invalidate the token
    // For now, we just return success
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  }
}

