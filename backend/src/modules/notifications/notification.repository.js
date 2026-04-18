import pool from '../../database/connection.js';

class NotificationRepository {

  /**
   * Insert a new notification record.
   * Called internally by the service when a booking event occurs.
   */
  async create({ user_id, booking_id, type, message }) {
    const [result] = await pool.query(
      `INSERT INTO notifications (user_id, booking_id, type, message, read_status)
       VALUES (?, ?, ?, ?, FALSE)`,
      [user_id, booking_id || null, type, message]
    );
    return result.insertId;
  }

  /**
   * Fetch all notifications for a given user, newest first.
   */
  async findByUserId(user_id) {
    const [rows] = await pool.query(
      `SELECT 
        n.*,
        b.start_datetime AS booking_start,
        b.end_datetime   AS booking_end,
        r.name           AS room_name
       FROM notifications n
       LEFT JOIN bookings b ON n.booking_id = b.id
       LEFT JOIN rooms    r ON b.room_id    = r.id
       WHERE n.user_id = ?
       ORDER BY n.sent_at DESC`,
      [user_id]
    );
    return rows;
  }

  /**
   * Find a single notification by ID (for ownership verification).
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Mark a single notification as read.
   */
  async markAsRead(id) {
    const [result] = await pool.query(
      'UPDATE notifications SET read_status = TRUE WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  }

  /**
   * Mark ALL unread notifications as read for a given user.
   */
  async markAllAsRead(user_id) {
    const [result] = await pool.query(
      'UPDATE notifications SET read_status = TRUE WHERE user_id = ? AND read_status = FALSE',
      [user_id]
    );
    return result.affectedRows;
  }

  /**
   * Count unread notifications for a user (useful for badge counts in frontend).
   */
  async countUnread(user_id) {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_status = FALSE',
      [user_id]
    );
    return rows[0].count;
  }
}

export default new NotificationRepository();
