import reportsService from './reports.service.js';

class ReportsController {

  /**
   * GET /api/v1/reports/bookings
   * Optional: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   */
  async getBookingSummary(req, res, next) {
    try {
      const { start_date, end_date } = req.query;
      const data = await reportsService.getBookingSummary(start_date, end_date);

      res.status(200).json({
        success: true,
        message: 'Booking summary report generated',
        data
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/reports/rooms
   * Optional: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   */
  async getRoomUsage(req, res, next) {
    try {
      const { start_date, end_date } = req.query;
      const rooms = await reportsService.getRoomUsage(start_date, end_date);

      res.status(200).json({
        success: true,
        message: 'Room usage report generated',
        data: { rooms, count: rooms.length }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/reports/users
   * Optional: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   */
  async getUserActivity(req, res, next) {
    try {
      const { start_date, end_date } = req.query;
      const users = await reportsService.getUserActivity(start_date, end_date);

      res.status(200).json({
        success: true,
        message: 'User activity report generated',
        data: { users, count: users.length }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/reports/peak-times
   * Optional: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   */
  async getPeakTimes(req, res, next) {
    try {
      const { start_date, end_date } = req.query;
      const data = await reportsService.getPeakTimes(start_date, end_date);

      res.status(200).json({
        success: true,
        message: 'Peak time analysis generated',
        data
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
  /**
   * GET /api/v1/reports/export
   * Implementation of FR-21: CSV Export
   */
  async exportCSV(req, res, next) {
    try {
      const { start_date, end_date } = req.query;
      const csvData = await reportsService.exportCSV(start_date, end_date);

      const filename = `RBS_Report_${new Date().toISOString().split('T')[0]}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      
      return res.status(200).send(csvData);
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
}

export default new ReportsController();
