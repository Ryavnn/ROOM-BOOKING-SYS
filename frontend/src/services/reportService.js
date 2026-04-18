import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiClient } from './apiClient';

/**
 * reportService.js
 * Handles analytics and statistics endpoints.
 */

export const reportService = {
  async getBookingSummary() {
    const response = await apiClient.get('/reports/bookings');
    return response.data;
  },

  async getRoomUsage() {
    const response = await apiClient.get('/reports/rooms');
    return response.data;
  },

  async getUserActivity() {
    const response = await apiClient.get('/reports/users');
    return response.data;
  },

  async getPeakTimes() {
    const response = await apiClient.get('/reports/peak-times');
    return response.data;
  },

  async exportReport(params = {}) {
    return await apiClient.download('/reports/export', { params });
  },

  generatePDFReport(data) {
    const { summary, usage, peaks } = data;
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();

    // 1. Header & Branding
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.text('ROOM BOOKING SYSTEM', 20, 20);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('OFFICIAL SYSTEM INTELLIGENCE REPORT', 20, 30);
    doc.text(`Generated: ${timestamp}`, 140, 30);

    // 2. Summary Section
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Executive Summary', 20, 55);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const summaryText = [
      `Total Reservations Processed: ${summary?.total_bookings || 0}`,
      `Peak Occupancy Rate Index: ${peaks.length > 0 ? peaks[0].count : 0} hits/hour`,
      `Active Resource Allocation: ${usage.length} tracked rooms`
    ];
    doc.text(summaryText, 20, 65);

    // 3. Room Utilization Table
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Asset Utilization Analysis', 20, 95);

    const tableData = usage.map(u => [
      u.room_name,
      u.booking_count,
      `${Math.round((u.booking_count / (summary?.total_bookings || 1)) * 100)}%`
    ]);

    autoTable(doc, {
      startY: 105,
      head: [['Room Identity', 'Sessions Recorded', 'Utilization Index']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 5 },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    // 4. Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`Internal Document - Page ${i} of ${pageCount}`, 105, 285, { align: 'center' });
    }

    doc.save(`RBS_Intelligence_Report_${new Date().getTime()}.pdf`);
  }
};
