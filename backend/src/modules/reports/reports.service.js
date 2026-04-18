import reportsRepository from './reports.repository.js';

class ReportsService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  /**
   * Validate an optional date range.
   * Both dates are optional — if provided, start must be ≤ end.
   */
  _validateDateRange(startDate, endDate) {
    if (startDate && isNaN(new Date(startDate).getTime())) {
      this._throw('start_date is not a valid date', 400);
    }
    if (endDate && isNaN(new Date(endDate).getTime())) {
      this._throw('end_date is not a valid date', 400);
    }
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      this._throw('start_date must be before or equal to end_date', 400);
    }
  }

  /**
   * Internal helper to escape and quote CSV values
   */
  _toCSVValue(val) {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  /**
   * Implementation of FR-21: Report Exports (CSV)
   * Fetches detailed data and transforms it into a CSV string.
   */
  async exportCSV(startDate, endDate) {
    this._validateDateRange(startDate, endDate);
    
    const bookings = await reportsRepository.getDetailedBookings(startDate, endDate);
    
    if (bookings.length === 0) {
      return 'No data available for the selected period';
    }

    const headers = [
      'Booking ID', 'User Name', 'User Email', 'Room Name', 'Room Type',
      'Start Time', 'End Time', 'Purpose', 'Attendees', 'Status', 'Created At'
    ];

    const rows = bookings.map(b => [
      b.id,
      b.user_name,
      b.user_email,
      b.room_name,
      b.room_type,
      b.start_datetime,
      b.end_datetime,
      b.purpose,
      b.attendees,
      b.status,
      b.created_at
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(this._toCSVValue).join(','))
    ].join('\n');

    return csvContent;
  }

  // ─────────────────────────────────────────────────────────────
  // Booking Summary
  // ─────────────────────────────────────────────────────────────

  async getBookingSummary(startDate, endDate) {
    this._validateDateRange(startDate, endDate);

    const raw = await reportsRepository.getBookingSummary(startDate, endDate);

    // Cast all MySQL COUNT/SUM results to integers (they come as strings)
    const summary = {
      total_bookings:    parseInt(raw.total_bookings)    || 0,
      approved:          parseInt(raw.approved)          || 0,
      pending:           parseInt(raw.pending)           || 0,
      rejected:          parseInt(raw.rejected)          || 0,
      cancelled:         parseInt(raw.cancelled)         || 0,
      unique_rooms_used: parseInt(raw.unique_rooms_used) || 0,
      unique_users:      parseInt(raw.unique_users)      || 0,
    };

    // Compute derived metrics
    summary.approval_rate = summary.total_bookings > 0
      ? parseFloat(((summary.approved / summary.total_bookings) * 100).toFixed(2))
      : 0;

    summary.period = { start_date: startDate || 'all time', end_date: endDate || 'all time' };

    return summary;
  }

  // ─────────────────────────────────────────────────────────────
  // Room Usage
  // ─────────────────────────────────────────────────────────────

  async getRoomUsage(startDate, endDate) {
    this._validateDateRange(startDate, endDate);

    const rooms = await reportsRepository.getRoomUsage(startDate, endDate);

    return rooms.map(r => ({
      room_id:           r.room_id,
      room_name:         r.room_name,
      room_type:         r.room_type,
      capacity:          r.capacity,
      total_bookings:    parseInt(r.total_bookings)    || 0,
      approved_bookings: parseInt(r.approved_bookings) || 0,
      pending_bookings:  parseInt(r.pending_bookings)  || 0,
      // utilization_rate = % of total active bookings that were approved
      utilization_rate:  parseFloat(r.utilization_rate) || 0,
    }));
  }

  // ─────────────────────────────────────────────────────────────
  // User Activity
  // ─────────────────────────────────────────────────────────────

  async getUserActivity(startDate, endDate) {
    this._validateDateRange(startDate, endDate);

    const users = await reportsRepository.getUserActivity(startDate, endDate);

    return users.map(u => ({
      user_id:             u.user_id,
      user_name:           u.user_name,
      email:               u.email,
      role:                u.role,
      total_bookings:      parseInt(u.total_bookings)      || 0,
      approved_bookings:   parseInt(u.approved_bookings)   || 0,
      pending_bookings:    parseInt(u.pending_bookings)    || 0,
      cancelled_bookings:  parseInt(u.cancelled_bookings)  || 0,
      rejected_bookings:   parseInt(u.rejected_bookings)   || 0,
    }));
  }

  // ─────────────────────────────────────────────────────────────
  // Peak Times
  // ─────────────────────────────────────────────────────────────

  async getPeakTimes(startDate, endDate) {
    this._validateDateRange(startDate, endDate);

    const { hourly, daily } = await reportsRepository.getPeakTimes(startDate, endDate);

    // Map hours to human-readable labels (e.g. 9 → "09:00–10:00")
    const hourlyFormatted = hourly.map(h => ({
      hour:          h.hour,
      label:         `${String(h.hour).padStart(2, '0')}:00–${String(h.hour + 1).padStart(2, '0')}:00`,
      booking_count: parseInt(h.booking_count)  || 0,
      approved_count: parseInt(h.approved_count) || 0,
    }));

    const dailyFormatted = daily.map(d => ({
      day_name:      d.day_name,
      booking_count: parseInt(d.booking_count) || 0,
    }));

    // Surface the single busiest hour for quick dashboard display
    const busiestHour = hourlyFormatted.length > 0 ? hourlyFormatted[0] : null;

    return {
      hourly:        hourlyFormatted,
      daily:         dailyFormatted,
      busiest_hour:  busiestHour,
    };
  }
}

export default new ReportsService();
