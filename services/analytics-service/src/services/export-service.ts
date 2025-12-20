import fs from 'fs';
import path from 'path';

import { db } from '@nilelink/db';
import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';

import { ExportRequest, ReportData } from '../types';

export class ExportService {
  constructor(private database: any) {}

  async exportData(request: ExportRequest): Promise<string> {
    let filePath: string;

    switch (request.format) {
      case 'pdf':
        filePath = await this.exportToPDF(request);
        break;
      case 'csv':
        filePath = await this.exportToCSV(request);
        break;
      case 'excel':
        filePath = await this.exportToExcel(request);
        break;
      case 'json':
        filePath = await this.exportToJSON(request);
        break;
      default:
        throw new Error(`Unsupported export format: ${request.format}`);
    }

    // Send email if requested
    if (request.emailTo && request.emailTo.length > 0) {
      await this.sendEmailWithAttachment(request.emailTo, filePath, request.type);
    }

    return filePath;
  }

  private async exportToPDF(request: ExportRequest): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${request.type}_export_${timestamp}.pdf`;
    const filePath = path.join('/tmp', fileName);

    const doc = new PDFDocument();
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Add title
    doc.fontSize(20).text(`${request.type.toUpperCase()} Export`, 50, 50);
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, 50, 80);

    // Add data sections
    if (request.type === 'report' && request.data.sections) {
      await this.addReportSectionsToPDF(doc, request.data.sections);
    } else {
      await this.addRawDataToPDF(doc, request.data);
    }

    // Add charts if included
    if (request.options.includeCharts && request.data.charts) {
      doc.addPage();
      doc.fontSize(16).text('Charts', 50, 50);
      // Note: Chart rendering in PDF is complex and would require additional libraries
      doc.fontSize(10).text('Charts not rendered in PDF export', 50, 80);
    }

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    });
  }

  private async exportToCSV(request: ExportRequest): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${request.type}_export_${timestamp}.csv`;
    const filePath = path.join('/tmp', fileName);

    const parser = new Parser();
    let csv: string;

    if (request.type === 'report' && request.data.sections) {
      // Export report sections as separate CSV files or combine them
      csv = await this.convertReportToCSV(request.data);
    } else {
      csv = parser.parse(request.data);
    }

    fs.writeFileSync(filePath, csv);
    return filePath;
  }

  private async exportToExcel(request: ExportRequest): Promise<string> {
    // For Excel export, we would typically use a library like 'exceljs'
    // For now, we'll return a mock path as Excel implementation is complex
    const timestamp = Date.now();
    const fileName = `${request.type}_export_${timestamp}.xlsx`;
    const filePath = path.join('/tmp', fileName);

    // Mock Excel file creation
    fs.writeFileSync(filePath, 'Mock Excel content');
    return filePath;
  }

  private async exportToJSON(request: ExportRequest): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${request.type}_export_${timestamp}.json`;
    const filePath = path.join('/tmp', fileName);

    const jsonData = JSON.stringify(request.data, null, 2);
    fs.writeFileSync(filePath, jsonData);
    return filePath;
  }

  private async addReportSectionsToPDF(
    doc: PDFDocument,
    sections: Record<string, any>
  ): Promise<void> {
    let yPosition = 120;

    for (const [sectionName, sectionData] of Object.entries(sections)) {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }

      doc.fontSize(14).text(sectionName.replace('_', ' ').toUpperCase(), 50, yPosition);
      yPosition += 30;

      if (typeof sectionData === 'object') {
        for (const [key, value] of Object.entries(sectionData)) {
          if (yPosition > 700) {
            doc.addPage();
            yPosition = 50;
          }

          doc.fontSize(10).text(`${key}: ${JSON.stringify(value)}`, 70, yPosition);
          yPosition += 20;
        }
      } else {
        doc.fontSize(10).text(String(sectionData), 70, yPosition);
        yPosition += 20;
      }

      yPosition += 10;
    }
  }

  private async addRawDataToPDF(doc: PDFDocument, data: any): Promise<void> {
    let yPosition = 120;

    if (Array.isArray(data)) {
      // Handle array data
      doc.fontSize(12).text('Data (Array):', 50, yPosition);
      yPosition += 30;

      data.slice(0, 50).forEach((item, index) => {
        // Limit to first 50 items
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        doc.fontSize(10).text(`${index + 1}. ${JSON.stringify(item)}`, 50, yPosition);
        yPosition += 15;
      });

      if (data.length > 50) {
        doc.fontSize(10).text(`... and ${data.length - 50} more items`, 50, yPosition);
      }
    } else if (typeof data === 'object') {
      // Handle object data
      doc.fontSize(12).text('Data (Object):', 50, yPosition);
      yPosition += 30;

      for (const [key, value] of Object.entries(data)) {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        doc.fontSize(10).text(`${key}: ${JSON.stringify(value)}`, 50, yPosition);
        yPosition += 15;
      }
    } else {
      // Handle primitive data
      doc.fontSize(12).text('Data:', 50, yPosition);
      yPosition += 30;
      doc.fontSize(10).text(String(data), 50, yPosition);
    }
  }

  private async convertReportToCSV(reportData: ReportData): Promise<string> {
    const csvSections: string[] = [];

    // Add summary section
    csvSections.push('Section,Metric,Value');
    csvSections.push(`Summary,Total Revenue,${reportData.summary.totalRevenue}`);
    csvSections.push(`Summary,Total Orders,${reportData.summary.totalOrders}`);
    csvSections.push(`Summary,New Customers,${reportData.summary.newCustomers}`);
    csvSections.push(`Summary,Average Order Value,${reportData.summary.averageOrderValue}`);
    csvSections.push('');

    // Add other sections
    for (const [sectionName, sectionData] of Object.entries(reportData.sections)) {
      csvSections.push(`${sectionName}`);

      if (Array.isArray(sectionData)) {
        csvSections.push('Index,Data');
        sectionData.forEach((item, index) => {
          csvSections.push(`${index},${JSON.stringify(item)}`);
        });
      } else if (typeof sectionData === 'object') {
        csvSections.push('Key,Value');
        for (const [key, value] of Object.entries(sectionData)) {
          csvSections.push(`${key},${JSON.stringify(value)}`);
        }
      } else {
        csvSections.push(`Value,${sectionData}`);
      }

      csvSections.push('');
    }

    return csvSections.join('\n');
  }

  private async sendEmailWithAttachment(
    emailTo: string[],
    filePath: string,
    exportType: string
  ): Promise<void> {
    // This would implement actual email sending using nodemailer
    console.log(`Sending email to: ${emailTo.join(', ')}`);
    console.log(`Attachment: ${filePath}`);
    console.log(`Export type: ${exportType}`);

    // Mock email sending
    // In real implementation, you would:
    // 1. Configure nodemailer with SMTP settings
    // 2. Create email content
    // 3. Attach the file
    // 4. Send to recipients
  }

  // Utility method to get file size
  private getFileSize(filePath: string): number {
    try {
      const stats = fs.statSync(filePath);
      return stats.size;
    } catch (error) {
      return 0;
    }
  }

  // Method to cleanup old export files
  async cleanupOldExports(olderThanDays: number = 7): Promise<void> {
    const exportDir = '/tmp';
    const files = fs.readdirSync(exportDir);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    for (const file of files) {
      if (file.includes('_export_')) {
        const filePath = path.join(exportDir, file);
        const fileStats = fs.statSync(filePath);

        if (fileStats.mtime < cutoffDate) {
          try {
            fs.unlinkSync(filePath);
            console.log(`Deleted old export file: ${file}`);
          } catch (error) {
            console.error(`Error deleting file ${file}:`, error);
          }
        }
      }
    }
  }

  // Method to get export history
  async getExportHistory(tenantId: string, limit: number = 50): Promise<any[]> {
    // This would typically query a database table that tracks exports
    // For now, returning mock data
    return [
      {
        id: 'exp_1',
        type: 'report',
        format: 'pdf',
        createdAt: new Date(),
        fileSize: 1024 * 1024, // 1MB
        status: 'completed',
      },
    ];
  }
}
