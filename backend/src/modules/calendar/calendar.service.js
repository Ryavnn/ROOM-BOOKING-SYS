import calendarRepository from './calendar.repository.js';

class CalendarService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  /**
   * Transform a raw DB booking row into a frontend-ready calendar event object.
   * Follows the standard calendar event shape: { id, title, start, end, ... }
   *
   * @param {Object} row - Raw DB row from the JOIN query
   */
  _toCalendarEvent(row) {
    return {
      id:        row.id,
      // "title" is the calendar display label — falls back gracefully
      title:     row.purpose || 'Room Booking',
      room_id:   row.room_id,
      room_name: row.room_name,
      room_type: row.room_type,
      // "start" and "end" match the standard used by FullCalendar, DHTMLX, etc.
      start:     row.start_datetime,
      end:       row.end_datetime,
      status:    row.status,
      attendees: row.attendees,
      user_id:   row.user_id,
      user_name: row.user_name,
    };
  }

  /**
   * GET /api/v1/calendar
   * Fetch and transform bookings into calendar event format.
   */
  async getCalendarEvents(queryParams, requestingUser) {
    const { start_date, end_date, room_id, status } = queryParams;

    // ── 1. Validate date range ───────────────────────────────────────────
    const start = new Date(start_date);
    const end   = new Date(end_date);

    if (isNaN(start.getTime())) {
      this._throw('start_date is not a valid date', 400);
    }
    if (isNaN(end.getTime())) {
      this._throw('end_date is not a valid date', 400);
    }
    if (start > end) {
      this._throw('start_date must be before or equal to end_date', 400);
    }

    // Warn on excessively large date ranges (> 90 days) to prevent heavy queries
    const dayDiff = (end - start) / (1000 * 60 * 60 * 24);
    if (dayDiff > 90) {
      this._throw('Date range cannot exceed 90 days', 400);
    }

    // ── 2. Build query options based on role ────────────────────────────
    const queryOptions = {
      start_date,
      end_date,
      room_id: room_id || null,
      status:  status  || null,
      // Non-admins get visibility filtering applied at the DB level
      user_id: requestingUser.role !== 'admin' ? requestingUser.user_id : null
    };

    // ── 3. Fetch raw bookings ────────────────────────────────────────────
    const rows = await calendarRepository.findCalendarEvents(queryOptions);

    // ── 4. Transform into calendar event format ──────────────────────────
    const events = rows.map(row => this._toCalendarEvent(row));

    return events;
  }

  /**
   * GET /api/v1/calendar/rooms
   * Fetch rooms list for frontend filter UI.
   */
  async getRoomsForFilter() {
    return calendarRepository.findAllRooms();
  }
}

export default new CalendarService();
