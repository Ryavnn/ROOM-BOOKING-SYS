import pool from '../../database/connection.js';

/**
 * Approval Repository
 * Handles DB operations specifically for the approval lifecycle.
 * Read operations delegate to the shared bookings table.
 */
class ApprovalRepository {

  /**
   * Fetch a booking by ID with user and room context.
   */
  async findBookingById(id) {
    const query = `
      SELECT 
        b.*,
        u.name    AS user_name,
        u.email   AS user_email,
        r.name    AS room_name,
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
   * APPROVAL OVERLAP RE-CHECK (CRITICAL — different from creation check)
   * ─────────────────────────────────────────────────────────────────────────
   *
   * During booking CREATION we checked against: status IN ('pending', 'approved')
   *
   * During APPROVAL we check ONLY against: status = 'approved'
   *
   * Reason: Another booking may have been APPROVED for the same slot between
   * this booking's creation and its approval. Pending bookings do not block
   * approval — only already-approved ones do.
   *
   * Overlap formula: (new_start < existing_end) AND (new_end > existing_start)
   *
   * @param {number} room_id
   * @param {string} start_datetime
   * @param {string} end_datetime
   * @param {number} excludeBookingId - The booking being approved (must exclude itself)
   */
  async findApprovedOverlapping(room_id, start_datetime, end_datetime, excludeBookingId) {
    const query = `
      SELECT id, start_datetime, end_datetime
      FROM bookings
      WHERE room_id    = ?
        AND status     = 'approved'
        AND id        != ?
        AND start_datetime < ?
        AND end_datetime   > ?
    `;
    const [rows] = await pool.query(
      query,
      [room_id, excludeBookingId, end_datetime, start_datetime]
    );
    return rows;
  }

  /**
   * Update a booking's status and optionally add admin notes.
   * Used for both approve and reject transitions.
   */
  async updateStatus(id, status, admin_notes = null) {
    const [result] = await pool.query(
      `UPDATE bookings SET status = ?, admin_notes = ? WHERE id = ?`,
      [status, admin_notes, id]
    );
    return result.affectedRows;
  }
}

export default new ApprovalRepository();
