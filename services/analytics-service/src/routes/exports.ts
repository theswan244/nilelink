import { Router } from 'express';

import { AnalyticsService } from '../services/analytics-service';
import { ExportRequest } from '../types';

const router = Router();
const analyticsService = new AnalyticsService();

// GET /api/v1/exports - List available exports
router.get('/', async (req, res) => {
  try {
    const { tenantId, type, limit = 50 } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically query the database for export history
    // For now, returning mock data
    const exports = [
      {
        id: 'exp_1',
        type: 'sales_report',
        format: 'pdf',
        createdAt: new Date(),
        fileSize: 1024 * 1024, // 1MB
        status: 'completed',
        downloadUrl: '/api/v1/exports/download/exp_1',
      },
      {
        id: 'exp_2',
        type: 'customer_data',
        format: 'csv',
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        fileSize: 512 * 1024, // 512KB
        status: 'completed',
        downloadUrl: '/api/v1/exports/download/exp_2',
      },
    ];

    res.json({
      success: true,
      data: {
        exports,
        total: exports.length,
      },
    });
  } catch (error) {
    console.error('Error fetching exports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch exports',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports - Create new export
router.post('/', async (req, res) => {
  try {
    const exportRequest: ExportRequest = req.body;

    if (!exportRequest.type || !exportRequest.format || !exportRequest.data) {
      return res.status(400).json({
        success: false,
        error: 'Export type, format, and data are required',
      });
    }

    // Set default options
    exportRequest.options = exportRequest.options || {};
    exportRequest.options.includeCharts = exportRequest.options.includeCharts || false;
    exportRequest.options.includeSummary = exportRequest.options.includeSummary || true;

    const filePath = await analyticsService.exportData(exportRequest);

    res.json({
      success: true,
      data: {
        exportId: `exp_${Date.now()}`,
        filePath,
        message: 'Export created successfully',
      },
    });
  } catch (error) {
    console.error('Error creating export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports/sales - Export sales data
router.post('/sales', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId, format, emailTo } = req.body;

    if (!tenantId || !startDate || !endDate || !format) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID, start date, end date, and format are required',
      });
    }

    // Get sales data
    const salesMetrics = await analyticsService.getSalesMetrics({
      tenantId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      branchId,
    });

    const exportRequest: ExportRequest = {
      type: 'sales_data',
      format,
      data: salesMetrics,
      emailTo,
      options: {
        includeCharts: true,
        includeSummary: true,
        dateRange: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      },
    };

    const filePath = await analyticsService.exportData(exportRequest);

    res.json({
      success: true,
      data: {
        exportId: `exp_${Date.now()}`,
        filePath,
        message: 'Sales export created successfully',
      },
    });
  } catch (error) {
    console.error('Error creating sales export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create sales export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports/customers - Export customer data
router.post('/customers', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId, format, emailTo } = req.body;

    if (!tenantId || !startDate || !endDate || !format) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID, start date, end date, and format are required',
      });
    }

    // Get customer data
    const customerMetrics = await analyticsService.getCustomerMetrics({
      tenantId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      branchId,
    });

    const exportRequest: ExportRequest = {
      type: 'customer_data',
      format,
      data: customerMetrics,
      emailTo,
      options: {
        includeCharts: true,
        includeSummary: true,
        dateRange: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      },
    };

    const filePath = await analyticsService.exportData(exportRequest);

    res.json({
      success: true,
      data: {
        exportId: `exp_${Date.now()}`,
        filePath,
        message: 'Customer export created successfully',
      },
    });
  } catch (error) {
    console.error('Error creating customer export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create customer export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports/inventory - Export inventory data
router.post('/inventory', async (req, res) => {
  try {
    const { tenantId, startDate, endDate, branchId, format, emailTo } = req.body;

    if (!tenantId || !startDate || !endDate || !format) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID, start date, end date, and format are required',
      });
    }

    // Get inventory data
    const inventoryMetrics = await analyticsService.getInventoryMetrics({
      tenantId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      branchId,
    });

    const exportRequest: ExportRequest = {
      type: 'inventory_data',
      format,
      data: inventoryMetrics,
      emailTo,
      options: {
        includeCharts: true,
        includeSummary: true,
        dateRange: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      },
    };

    const filePath = await analyticsService.exportData(exportRequest);

    res.json({
      success: true,
      data: {
        exportId: `exp_${Date.now()}`,
        filePath,
        message: 'Inventory export created successfully',
      },
    });
  } catch (error) {
    console.error('Error creating inventory export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create inventory export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/exports/download/:exportId - Download export file
router.get('/download/:exportId', async (req, res) => {
  try {
    const { exportId } = req.params;

    // This would typically retrieve the file from storage (S3, local disk, etc.)
    // For now, returning a mock response
    res.json({
      success: true,
      data: {
        exportId,
        message: 'Export file not found. Please regenerate.',
        downloadUrl: null,
      },
    });
  } catch (error) {
    console.error('Error downloading export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to download export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// DELETE /api/v1/exports/:exportId - Delete export
router.delete('/:exportId', async (req, res) => {
  try {
    const { exportId } = req.params;

    // This would typically delete the export file and database record
    // For now, returning a mock response
    res.json({
      success: true,
      message: 'Export deleted successfully',
      exportId,
    });
  } catch (error) {
    console.error('Error deleting export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports/schedule - Schedule automated exports
router.post('/schedule', async (req, res) => {
  try {
    const { tenantId, type, format, frequency, time, timezone, emailTo, filters } = req.body;

    if (!tenantId || !type || !format || !frequency || !time) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID, type, format, frequency, and time are required',
      });
    }

    // This would typically save the schedule and set up automated exports
    // For now, returning a mock response
    const scheduleId = `sched_${Date.now()}`;

    res.json({
      success: true,
      data: {
        scheduleId,
        message: 'Export scheduled successfully',
      },
    });
  } catch (error) {
    console.error('Error scheduling export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/exports/schedules - List scheduled exports
router.get('/schedules', async (req, res) => {
  try {
    const { tenantId, limit = 50 } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically query the database for scheduled exports
    // For now, returning mock data
    const schedules = [
      {
        id: 'sched_1',
        type: 'sales_report',
        format: 'pdf',
        frequency: 'weekly',
        time: '09:00',
        timezone: 'UTC',
        emailTo: ['manager@company.com'],
        enabled: true,
        createdAt: new Date(),
      },
    ];

    res.json({
      success: true,
      data: {
        schedules,
        total: schedules.length,
      },
    });
  } catch (error) {
    console.error('Error fetching scheduled exports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch scheduled exports',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// PUT /api/v1/exports/schedules/:scheduleId - Update scheduled export
router.put('/schedules/:scheduleId', async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const { frequency, time, timezone, emailTo, enabled } = req.body;

    if (!scheduleId) {
      return res.status(400).json({
        success: false,
        error: 'Schedule ID is required',
      });
    }

    // This would typically update the schedule in the database
    // For now, returning a mock response
    res.json({
      success: true,
      data: {
        scheduleId,
        message: 'Scheduled export updated successfully',
      },
    });
  } catch (error) {
    console.error('Error updating scheduled export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update scheduled export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// DELETE /api/v1/exports/schedules/:scheduleId - Delete scheduled export
router.delete('/schedules/:scheduleId', async (req, res) => {
  try {
    const { scheduleId } = req.params;

    if (!scheduleId) {
      return res.status(400).json({
        success: false,
        error: 'Schedule ID is required',
      });
    }

    // This would typically delete the schedule from the database
    // For now, returning a mock response
    res.json({
      success: true,
      message: 'Scheduled export deleted successfully',
      scheduleId,
    });
  } catch (error) {
    console.error('Error deleting scheduled export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete scheduled export',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/exports/cleanup - Clean up old export files
router.post('/cleanup', async (req, res) => {
  try {
    const { tenantId, olderThanDays = 7 } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically clean up old files from storage
    // For now, returning a mock response
    const cleanedFiles = 5;
    const freedSpace = cleanedFiles * 1024 * 1024; // 5MB

    res.json({
      success: true,
      data: {
        cleanedFiles,
        freedSpace,
        message: `Cleaned up ${cleanedFiles} old export files`,
      },
    });
  } catch (error) {
    console.error('Error cleaning up exports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clean up exports',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
