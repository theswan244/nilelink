import { Router } from 'express';

import { AnalyticsService } from '../services/analytics-service';
import { DashboardFilters } from '../types';

const router = Router();
const analyticsService = new AnalyticsService();

// GET /api/v1/dashboards/executive - Executive dashboard
router.get('/executive', async (req, res) => {
  try {
    const { tenantId, branchId, startDate, endDate, categories, locations } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
      categories: categories ? (categories as string).split(',') : undefined,
      locations: locations ? (locations as string).split(',') : undefined,
    };

    const dashboard = await analyticsService.getDashboardData('executive', filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching executive dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch executive dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/dashboards/operational - Operational dashboard
router.get('/operational', async (req, res) => {
  try {
    const { tenantId, branchId, startDate, endDate } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
    };

    const dashboard = await analyticsService.getDashboardData('operational', filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching operational dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch operational dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/dashboards/financial - Financial dashboard
router.get('/financial', async (req, res) => {
  try {
    const { tenantId, branchId, startDate, endDate } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
    };

    const dashboard = await analyticsService.getDashboardData('financial', filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching financial dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch financial dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/dashboards/inventory - Inventory dashboard
router.get('/inventory', async (req, res) => {
  try {
    const { tenantId, branchId, startDate, endDate } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
    };

    const dashboard = await analyticsService.getDashboardData('inventory', filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching inventory dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch inventory dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/dashboards/delivery - Delivery dashboard
router.get('/delivery', async (req, res) => {
  try {
    const { tenantId, branchId, startDate, endDate } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
    };

    const dashboard = await analyticsService.getDashboardData('delivery', filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching delivery dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch delivery dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/dashboards/:dashboardId - Custom dashboard
router.get('/:dashboardId', async (req, res) => {
  try {
    const { dashboardId } = req.params;
    const { tenantId, branchId, startDate, endDate, categories, locations } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const filters: DashboardFilters = {
      branchId: branchId as string,
      dateRange: {
        startDate: startDate
          ? new Date(startDate as string)
          : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        endDate: endDate ? new Date(endDate as string) : new Date(),
      },
      categories: categories ? (categories as string).split(',') : undefined,
      locations: locations ? (locations as string).split(',') : undefined,
    };

    const dashboard = await analyticsService.getDashboardData(dashboardId, filters);
    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/dashboards/custom - Create custom dashboard
router.post('/custom', async (req, res) => {
  try {
    const { dashboardId, name, widgets, kpis, filters } = req.body;

    if (!dashboardId || !name || !widgets) {
      return res.status(400).json({
        success: false,
        error: 'Dashboard ID, name, and widgets are required',
      });
    }

    // This would typically save the custom dashboard configuration
    // For now, returning a mock response
    const dashboard = {
      dashboardId,
      name,
      type: 'custom',
      lastUpdated: new Date(),
      kpis: kpis || [],
      widgets,
      filters: filters || {},
    };

    res.json({
      success: true,
      data: dashboard,
      message: 'Custom dashboard created successfully',
    });
  } catch (error) {
    console.error('Error creating custom dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create custom dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// PUT /api/v1/dashboards/:dashboardId - Update dashboard
router.put('/:dashboardId', async (req, res) => {
  try {
    const { dashboardId } = req.params;
    const { name, widgets, kpis, filters } = req.body;

    if (!dashboardId) {
      return res.status(400).json({
        success: false,
        error: 'Dashboard ID is required',
      });
    }

    // This would typically update the dashboard configuration
    // For now, returning a mock response
    const dashboard = {
      dashboardId,
      name: name || 'Updated Dashboard',
      type: 'custom',
      lastUpdated: new Date(),
      kpis: kpis || [],
      widgets: widgets || [],
      filters: filters || {},
    };

    res.json({
      success: true,
      data: dashboard,
      message: 'Dashboard updated successfully',
    });
  } catch (error) {
    console.error('Error updating dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// DELETE /api/v1/dashboards/:dashboardId - Delete custom dashboard
router.delete('/:dashboardId', async (req, res) => {
  try {
    const { dashboardId } = req.params;

    if (!dashboardId) {
      return res.status(400).json({
        success: false,
        error: 'Dashboard ID is required',
      });
    }

    // This would typically delete the dashboard configuration
    // For now, returning a mock response
    res.json({
      success: true,
      message: 'Dashboard deleted successfully',
      dashboardId,
    });
  } catch (error) {
    console.error('Error deleting dashboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete dashboard',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
