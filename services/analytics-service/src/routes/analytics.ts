import { Router } from 'express';

import { AnalyticsService } from '../services/analytics-service';
import { AnalyticsRequest } from '../types';

const router = Router();
const analyticsService = new AnalyticsService();

// GET /api/v1/analytics/sales - Sales metrics
router.get('/sales', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId, groupBy } = req.query;

    const request: AnalyticsRequest = {
      tenantId: tenantId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      branchId: branchId as string,
      groupBy: groupBy as any,
    };

    const metrics = await analyticsService.getSalesMetrics(request);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching sales metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sales metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/analytics/customers - Customer metrics
router.get('/customers', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId, groupBy } = req.query;

    const request: AnalyticsRequest = {
      tenantId: tenantId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      branchId: branchId as string,
      groupBy: groupBy as any,
    };

    const metrics = await analyticsService.getCustomerMetrics(request);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching customer metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customer metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/analytics/inventory - Inventory metrics
router.get('/inventory', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId } = req.query;

    const request: AnalyticsRequest = {
      tenantId: tenantId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      branchId: branchId as string,
    };

    const metrics = await analyticsService.getInventoryMetrics(request);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching inventory metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch inventory metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/analytics/delivery - Delivery metrics
router.get('/delivery', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId } = req.query;

    const request: AnalyticsRequest = {
      tenantId: tenantId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      branchId: branchId as string,
    };

    const metrics = await analyticsService.getDeliveryMetrics(request);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching delivery metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch delivery metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/analytics/payment - Payment metrics
router.get('/payment', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId } = req.query;

    const request: AnalyticsRequest = {
      tenantId: tenantId as string,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      branchId: branchId as string,
    };

    const metrics = await analyticsService.getPaymentMetrics(request);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching payment metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch payment metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/analytics/realtime - Real-time metrics
router.get('/realtime', async (req, res) => {
  try {
    const { tenantId } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const metrics = await analyticsService.getRealTimeMetrics(tenantId as string);
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Error fetching real-time metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch real-time metrics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/analytics/subscribe - Subscribe to real-time updates
router.post('/subscribe', async (req, res) => {
  try {
    const { tenantId } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically set up WebSocket connection or Server-Sent Events
    res.json({
      success: true,
      message: 'Subscription setup initiated',
      tenantId,
    });
  } catch (error) {
    console.error('Error setting up subscription:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to set up subscription',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// DELETE /api/v1/analytics/unsubscribe - Unsubscribe from real-time updates
router.delete('/unsubscribe', async (req, res) => {
  try {
    const { tenantId } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically close WebSocket connection or stop Server-Sent Events
    res.json({
      success: true,
      message: 'Unsubscribed successfully',
      tenantId,
    });
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to unsubscribe',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
