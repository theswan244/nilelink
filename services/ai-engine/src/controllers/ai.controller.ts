import type { Request, Response } from 'express';
import { AIService } from '../services/ai.service';
import { AppError } from '@nilelink/shared';
import type { AuthenticatedRequest } from '../types';

const aiService = new AIService();

export class AIController {
  async forecastDemand(req: Request, res: Response): Promise<void> {
    try {
      const { productId, period, context } = req.body;

      if (!productId || !period) {
        throw new AppError('VALIDATION_ERROR', 'productId and period are required', 400);
      }

      const forecast = await aiService.forecastDemand({
        productId,
        period: Number(period),
        _context: context,
      });

      res.json({
        success: true,
        data: forecast,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Forecast failed',
        },
      });
    }
  }

  async optimizePricing(req: Request, res: Response): Promise<void> {
    try {
      const { productId, currentPrice, context } = req.body;

      if (!productId || currentPrice === undefined) {
        throw new AppError('VALIDATION_ERROR', 'productId and currentPrice are required', 400);
      }

      const optimization = await aiService.optimizePricing({
        productId,
        currentPrice: Number(currentPrice),
        _context: context,
      });

      res.json({
        success: true,
        data: optimization,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Pricing optimization failed',
        },
      });
    }
  }

  async detectFraud(req: Request, res: Response): Promise<void> {
    try {
      const { transaction, context } = req.body;

      if (!transaction) {
        throw new AppError('VALIDATION_ERROR', 'transaction is required', 400);
      }

      const detection = await aiService.detectFraud({
        transaction,
        _context: context,
      });

      res.json({
        success: true,
        data: detection,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Fraud detection failed',
        },
      });
    }
  }

  async getRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { userId, type, context } = req.body;

      if (!type) {
        throw new AppError('VALIDATION_ERROR', 'type is required', 400);
      }

      const recommendations = await aiService.getRecommendations({
        userId,
        type,
        _context: context,
      });

      res.json({
        success: true,
        data: recommendations,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Recommendations failed',
        },
      });
    }
  }

  async conversationalQuery(req: Request, res: Response): Promise<void> {
    try {
      const { query, context, type } = req.body;

      if (!query) {
        throw new AppError('VALIDATION_ERROR', 'query is required', 400);
      }

      const user = (req as AuthenticatedRequest).user;
      const response = await aiService.conversationalQuery({
        query,
        _context: context,
        userId: user?.userId,
        type,
      });

      res.json({
        success: true,
        data: response,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Query failed',
        },
      });
    }
  }

  async analyzeProfitDrop(req: Request, res: Response): Promise<void> {
    try {
      const { businessId, period, previousPeriod } = req.body;

      if (!businessId || !period || !previousPeriod) {
        throw new AppError('VALIDATION_ERROR', 'businessId, period, and previousPeriod are required', 400);
      }

      const insight = await aiService.analyzeProfitDrop({
        businessId,
        period: {
          start: new Date(period.start),
          end: new Date(period.end),
        },
        previousPeriod: {
          start: new Date(previousPeriod.start),
          end: new Date(previousPeriod.end),
        },
      });

      res.json({
        success: true,
        data: insight,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'AI_ERROR',
          message: error instanceof Error ? error.message : 'Analysis failed',
        },
      });
    }
  }
}

