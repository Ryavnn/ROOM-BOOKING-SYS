import pool from '../../database/connection.js';

class BookingRepository {
  /**
   * Fetch all bookings with optional filters.
   * Supports filtering by: user_id, room_id, status, date
   * @param {Object} filters
   */
  async findAll(filters = {}) {
    let query = `
      SELECT 
        b.*,
        u.name  AS user_name,
        u.email AS user_email,
        r.name  AS room_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms  r ON b.room_id = r.id
    `;
    const conditions = [];
    const values = [];

    if (filters.user_id) {
      conditions.push('b.user_id = ?');
      values.push(filters.user_id);
    }
    if (filters.room_id) {
      conditions.push('b.room_id = ?');
      values.push(parseInt(filters.room_id));
    }
    if (filters.status) {
      conditions.push('b.status = ?');
      values.push(filters.status);
    }
    // Date filter: include any booking that overlaps with the given calendar day
    if (filters.date) {
      conditions.push('DATE(b.start_datetime) = ?');
      values.push(filters.date);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY b.start_datetime ASC';

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * Fetch a single booking by ID, with joined user and room info.
   */
  async findById(id) {
    const query = `
      SELECT 
        b.*,
        u.name  AS user_name,
        u.email AS user_email,
        r.name  AS room_name,
        r.capacity AS room_capacity
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms  r ON b.room_id = r.id
      WHERE b.id = ?
    `;
    const [rows] = await pool.query(query, [id]);
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * ─────────────────────────────────────────────────────────────────────────
   * DOUBLE-BOOKING PREVENTION QUERY
   * ─────────────────────────────────────────────────────────────────────────
   * Detects overlapping bookings using the standard interval overlap formula:
   *
   *   Overlap exists when:
   *     (new_start < existing_end) AND (new_end > existing_start)
   *
   * Only checks ACTIVE bookings (pending or approved).
   * Cancelled and rejected bookings do NOT block the time slot.
   *
   * @param {number} room_id
   * @param {string} start_datetime
   * @param {string} end_datetime
   * @param {number|null} excludeBookingId - For updates: exclude the booking being modified
   */
  async findOverlapping(room_id, start_datetime, end_datetime, excludeBookingId = null) {
    let query = `
      SELECT id, start_datetime, end_datetime, status
      FROM bookings
      WHERE room_id = ?
        AND status IN ('pending', 'approved')
        AND start_datetime < ?
        AND end_datetime   > ?
    `;
    const values = [room_id, end_datetime, start_datetime];

    // Exclude current booking when checking update operations
    if (excludeBookingId) {
      query += ' AND id != ?';
      values.push(excludeBookingId);
    }

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * Create a new booking record. Status always starts as 'pending'.
   */
  async create(bookingData) {
    const { user_id, room_id, start_datetime, end_datetime, purpose, attendees } = bookingData;
    const [result] = await pool.query(
      `INSERT INTO bookings 
        (user_id, room_id, start_datetime, end_datetime, purpose, attendees, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [user_id, room_id, start_datetime, end_datetime, purpose || null, attendees]
    );
    return result.insertId;
  }

  /**
   * Update booking status (used by Approval Module and cancel flow).
   * @param {number} id
   * @param {string} status
   * @param {string|null} admin_notes
   */
  async updateStatus(id, status, admin_notes = null) {
    const [result] = await pool.query(
      `UPDATE bookings SET status = ?, admin_notes = ? WHERE id = ?`,
      [status, admin_notes, id]
    );
    return result.affectedRows;
  }

  /**
   * Hard delete — reserved for admin cleanup only.
   * Normal cancellations use updateStatus('cancelled').
   */
  async delete(id) {
    const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [id]);
    return result.affectedRows;
  }
  /**
   * Find all 'approved' bookings currently in progress.
   */
  async findActiveBookings() {
    const now = new Date();
    const query = `
      SELECT room_id 
      FROM bookings 
      WHERE status = 'approved'
        AND start_datetime <= ?
        AND end_datetime   >= ?
    `;
    const [rows] = await pool.query(query, [now, now]);
    return rows;
  }
}

export default new BookingRepository();
