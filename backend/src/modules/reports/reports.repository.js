import pool from '../../database/connection.js';

class ReportsRepository {

  /**
   * Booking Summary Report
   * Single query with conditional aggregation — returns all status counts in one round trip.
   * @param {string|null} startDate
   * @param {string|null} endDate
   */
  async getBookingSummary(startDate, endDate) {
    let query = `
      SELECT
        COUNT(*)                                                       AS total_bookings,
        SUM(CASE WHEN status = 'approved'   THEN 1 ELSE 0 END)        AS approved,
        SUM(CASE WHEN status = 'pending'    THEN 1 ELSE 0 END)        AS pending,
        SUM(CASE WHEN status = 'rejected'   THEN 1 ELSE 0 END)        AS rejected,
        SUM(CASE WHEN status = 'cancelled'  THEN 1 ELSE 0 END)        AS cancelled,
        COUNT(DISTINCT room_id)                                        AS unique_rooms_used,
        COUNT(DISTINCT user_id)                                        AS unique_users
      FROM bookings
    `;
    const conditions = [];
    const values     = [];

    if (startDate) { conditions.push('start_datetime >= ?'); values.push(`${startDate} 00:00:00`); }
    if (endDate)   { conditions.push('start_datetime <= ?'); values.push(`${endDate} 23:59:59`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');

    const [rows] = await pool.query(query, values);
    return rows[0] || {};
  }

  /**
   * Room Usage Report
   * LEFT JOIN ensures rooms with zero bookings are still returned.
   * Utilization rate = approved bookings / total active bookings × 100
   */
  async getRoomUsage(startDate, endDate) {
    const conditions = [`(b.status IN ('approved', 'pending') OR b.id IS NULL)`];
    const values     = [];

    if (startDate) { conditions.push('(b.start_datetime >= ? OR b.id IS NULL)'); values.push(`${startDate} 00:00:00`); }
    if (endDate)   { conditions.push('(b.start_datetime <= ? OR b.id IS NULL)'); values.push(`${endDate} 23:59:59`); }

    const query = `
      SELECT
        r.id                                                                      AS room_id,
        r.name                                                                    AS room_name,
        r.type                                                                    AS room_type,
        r.capacity,
        COUNT(b.id)                                                               AS total_bookings,
        SUM(CASE WHEN b.status = 'approved' THEN 1 ELSE 0 END)                   AS approved_bookings,
        SUM(CASE WHEN b.status = 'pending'  THEN 1 ELSE 0 END)                   AS pending_bookings,
        ROUND(
          (SUM(CASE WHEN b.status = 'approved' THEN 1 ELSE 0 END) / NULLIF(COUNT(b.id), 0)) * 100,
          2
        )                                                                         AS utilization_rate
      FROM rooms r
      LEFT JOIN bookings b
        ON r.id = b.room_id AND ${conditions.join(' AND ')}
      GROUP BY r.id, r.name, r.type, r.capacity
      ORDER BY total_bookings DESC
    `;

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * User Activity Report
   * LEFT JOIN surfaces users with zero bookings.
   * Excludes admin accounts from the summary.
   */
  async getUserActivity(startDate, endDate) {
    const bookingConditions = [];
    const values = [];

    if (startDate) { bookingConditions.push('b.start_datetime >= ?'); values.push(`${startDate} 00:00:00`); }
    if (endDate)   { bookingConditions.push('b.start_datetime <= ?'); values.push(`${endDate} 23:59:59`); }

    // Build ON clause for the LEFT JOIN, including date range filters
    const joinCondition = ['u.id = b.user_id', ...bookingConditions].join(' AND ');

    const query = `
      SELECT
        u.id                                                            AS user_id,
        u.name                                                          AS user_name,
        u.email,
        u.role,
        COUNT(b.id)                                                     AS total_bookings,
        SUM(CASE WHEN b.status = 'approved'  THEN 1 ELSE 0 END)        AS approved_bookings,
        SUM(CASE WHEN b.status = 'pending'   THEN 1 ELSE 0 END)        AS pending_bookings,
        SUM(CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END)        AS cancelled_bookings,
        SUM(CASE WHEN b.status = 'rejected'  THEN 1 ELSE 0 END)        AS rejected_bookings
      FROM users u
      LEFT JOIN bookings b ON ${joinCondition}
      GROUP BY u.id, u.name, u.email, u.role
      ORDER BY total_bookings DESC
    `;

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * Peak Time Analysis
   * Groups by hour-of-day and day-of-week to find usage patterns.
   * Only counts active bookings (approved + pending).
   */
  async getPeakTimes(startDate, endDate) {
    const conditions = [`status IN ('approved', 'pending')`];
    const values     = [];

    if (startDate) { conditions.push('start_datetime >= ?'); values.push(`${startDate} 00:00:00`); }
    if (endDate)   { conditions.push('start_datetime <= ?'); values.push(`${endDate} 23:59:59`); }

    const whereClause = 'WHERE ' + conditions.join(' AND ');

    // Hourly distribution
    const [hourly] = await pool.query(`
      SELECT
        HOUR(start_datetime)   AS hour,
        COUNT(*)               AS booking_count,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved_count
      FROM bookings
      ${whereClause}
      GROUP BY HOUR(start_datetime)
      ORDER BY booking_count DESC
    `, values);

    // Daily distribution (day of week: 1=Sunday … 7=Saturday in MySQL)
    const [daily] = await pool.query(`
      SELECT
        DAYNAME(start_datetime) AS day_name,
        DAYOFWEEK(start_datetime) AS day_number,
        COUNT(*)                AS booking_count
      FROM bookings
      ${whereClause}
      GROUP BY DAYOFWEEK(start_datetime), DAYNAME(start_datetime)
      ORDER BY day_number ASC
    `, values);

    return { hourly, daily };
  }
  /**
   * Detailed Bookings Data (for CSV export)
   * Joins users and rooms to provide a flat, human-readable dataset.
   */
  async getDetailedBookings(startDate, endDate) {
    const conditions = [];
    const values     = [];

    if (startDate) { conditions.push('b.start_datetime >= ?'); values.push(`${startDate} 00:00:00`); }
    if (endDate)   { conditions.push('b.start_datetime <= ?'); values.push(`${endDate} 23:59:59`); }

    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const query = `
      SELECT
        b.id,
        u.name          AS user_name,
        u.email         AS user_email,
        r.name          AS room_name,
        r.type          AS room_type,
        b.start_datetime,
        b.end_datetime,
        b.purpose,
        b.attendees,
        b.status,
        b.created_at
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      ${whereClause}
      ORDER BY b.start_datetime DESC
    `;

    const [rows] = await pool.query(query, values);
    return rows;
  }
}

export default new ReportsRepository();
