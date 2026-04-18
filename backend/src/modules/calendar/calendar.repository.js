import pool from '../../database/connection.js';

class CalendarRepository {

  /**
   * Fetch bookings for calendar display within a date range.
   *
   * Uses the OVERLAP formula (same as booking conflict detection):
   *   start_datetime < range_end  AND  end_datetime > range_start
   *
   * This captures all bookings that touch the requested range, including:
   *   - bookings that start within the range
   *   - bookings that end within the range
   *   - bookings that span the entire range
   *
   * @param {Object} options
   * @param {string} options.start_date   - Range start (YYYY-MM-DD)
   * @param {string} options.end_date     - Range end   (YYYY-MM-DD)
   * @param {number|null} options.room_id
   * @param {string|null} options.status
   * @param {number|null} options.user_id - If set, restricts to user's own bookings (non-admin)
   */
  async findCalendarEvents({ start_date, end_date, room_id, status, user_id = null }) {
    // Build the date boundaries at day-level for reliable overlap detection
    const rangeStart = `${start_date} 00:00:00`;
    const rangeEnd   = `${end_date} 23:59:59`;

    let query = `
      SELECT 
        b.id,
        b.purpose,
        b.start_datetime,
        b.end_datetime,
        b.status,
        b.attendees,
        b.user_id,
        r.id    AS room_id,
        r.name  AS room_name,
        r.type  AS room_type,
        u.name  AS user_name
      FROM bookings b
      JOIN rooms r ON b.room_id  = r.id
      JOIN users u ON b.user_id  = u.id
      WHERE b.start_datetime < ?
        AND b.end_datetime   > ?
    `;
    const values = [rangeEnd, rangeStart];

    // Optional filters
    if (room_id) {
      query += ' AND b.room_id = ?';
      values.push(parseInt(room_id));
    }

    if (status) {
      query += ' AND b.status = ?';
      values.push(status);
    } else {
      // Default: exclude cancelled and rejected from calendar unless requested
      query += ` AND b.status IN ('pending', 'approved')`;
    }

    // Non-admin user visibility:
    // Show approved bookings (for room awareness) + their own bookings (any status)
    if (user_id) {
      query += ` AND (b.status = 'approved' OR b.user_id = ?)`;
      values.push(user_id);
    }

    query += ' ORDER BY b.start_datetime ASC';

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * Fetch all rooms for the /calendar/rooms listing.
   * Used by the frontend to populate room filter dropdowns.
   */
  async findAllRooms() {
    const [rows] = await pool.query(
      `SELECT id, name, type, capacity, status 
       FROM rooms 
       ORDER BY name ASC`
    );
    return rows;
  }
}

export default new CalendarRepository();
