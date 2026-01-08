import { Router } from 'express';

import { AnalyticsService } from '../services/analytics-service';
import { ReportRequest, ReportSchedule } from '../types';

const router = Router();
const analyticsService = new AnalyticsService();

// GET /api/v1/reports/daily - Daily report
router.get('/daily', async (req, res) => {
  try {
    const { tenantId, date, branchId } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const targetDate = date ? new Date(date as string) : new Date();
    const startDate = new Date(targetDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);

    const request: ReportRequest = {
      type: 'daily',
      startDate,
      endDate,
      branchId: branchId as string,
      format: 'json',
      sections: ['sales_summary', 'customer_summary', 'kpi_summary'],
      includeCharts: false,
    };

    const report = await analyticsService.generateReport(request);
    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error generating daily report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate daily report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/reports/weekly - Weekly report
router.get('/weekly', async (req, res) => {
  try {
    const { tenantId, weekStart, branchId } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const startDate = weekStart ? new Date(weekStart as string) : new Date();
    startDate.setDate(startDate.getDate() - startDate.getDay()); // Start of week
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);

    const request: ReportRequest = {
      type: 'weekly',
      startDate,
      endDate,
      branchId: branchId as string,
      format: 'json',
      sections: ['sales_summary', 'customer_summary', 'delivery_summary', 'kpi_summary', 'trends'],
      includeCharts: true,
    };

    const report = await analyticsService.generateReport(request);
    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error generating weekly report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate weekly report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/reports/monthly - Monthly report
router.get('/monthly', async (req, res) => {
  try {
    const { tenantId, month, year, branchId } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    const targetYear = year ? parseInt(year as string) : new Date().getFullYear();
    const targetMonth = month ? parseInt(month as string) - 1 : new Date().getMonth();

    const startDate = new Date(targetYear, targetMonth, 1);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(targetYear, targetMonth + 1, 0);
    endDate.setHours(23, 59, 59, 999);

    const request: ReportRequest = {
      type: 'monthly',
      startDate,
      endDate,
      branchId: branchId as string,
      format: 'json',
      sections: [
        'sales_summary',
        'customer_summary',
        'inventory_summary',
        'delivery_summary',
        'payment_summary',
        'kpi_summary',
        'trends',
        'forecasts',
      ],
      includeCharts: true,
    };

    const report = await analyticsService.generateReport(request);
    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error generating monthly report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate monthly report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/reports/generate - Generate custom report
router.post('/generate', async (req, res) => {
  try {
    const request: ReportRequest = req.body;

    if (!request.tenantId || !request.startDate || !request.endDate) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID, start date, and end date are required',
      });
    }

    // Validate and set defaults
    request.startDate = new Date(request.startDate);
    request.endDate = new Date(request.endDate);
    request.format = request.format || 'json';
    request.sections = request.sections || ['sales_summary', 'kpi_summary'];
    request.includeCharts = request.includeCharts || false;

    const report = await analyticsService.generateReport(request);
    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error generating custom report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate custom report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/v1/reports/schedule - Schedule automated reports
router.post('/schedule', async (req, res) => {
  try {
    const schedule: ReportSchedule = req.body;

    if (!schedule.frequency || !schedule.time) {
      return res.status(400).json({
        success: false,
        error: 'Frequency and time are required',
      });
    }

    const success = await analyticsService.scheduleReport(schedule);

    if (success) {
      res.json({
        success: true,
        message: 'Report scheduled successfully',
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to schedule report',
      });
    }
  } catch (error) {
    console.error('Error scheduling report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/reports/history - Get report history
router.get('/history', async (req, res) => {
  try {
    const { tenantId, limit = 50 } = req.query;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
    }

    // This would typically query the database for stored reports
    // For now, returning mock data
    const reports = [
      {
        id: 'rpt_1',
        type: 'daily',
        generatedAt: new Date(),
        status: 'completed',
        filePath: '/path/to/report.pdf',
      },
    ];

    res.json({
      success: true,
      data: {
        reports,
        total: reports.length,
      },
    });
  } catch (error) {
    console.error('Error fetching report history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch report history',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /api/v1/reports/:reportId - Get specific report
router.get('/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;

    // This would typically fetch from stored reports database
    // For now, returning a mock response
    res.json({
      success: true,
      data: {
        reportId,
        message: 'Report not found in cache. Please regenerate.',
      },
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// DELETE /api/v1/reports/:reportId - Delete report
router.delete('/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;

    // This would typically delete from stored reports database
    // For now, returning a mock response
    res.json({
      success: true,
      message: 'Report deleted successfully',
      reportId,
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete report',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
