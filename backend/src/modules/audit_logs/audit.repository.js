import pool from '../../database/connection.js';

class AuditRepository {

  /**
   * Insert an audit log entry.
   * Kept intentionally lightweight — no JOINs on write path.
   */
  async create({ user_id, action, entity_type, entity_id, metadata, ip_address }) {
    const [result] = await pool.query(
      `INSERT INTO audit_logs
        (user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user_id     || null,
        action,
        entity_type || null,
        entity_id   || null,
        metadata    ? JSON.stringify(metadata) : null,
        ip_address  || null
      ]
    );
    return result.insertId;
  }

  /**
   * Fetch audit logs with optional filters.
   * LEFT JOIN users to surface actor name without requiring it.
   *
   * @param {Object} filters
   * @param {number}      filters.user_id
   * @param {string}      filters.action
   * @param {string}      filters.start_date
   * @param {string}      filters.end_date
   * @param {number}      filters.limit    - defaults to 100
   * @param {number}      filters.offset   - for pagination
   */
  async findAll({ user_id, action, start_date, end_date, limit = 100, offset = 0 } = {}) {
    let query = `
      SELECT
        a.id,
        a.user_id,
        u.name        AS actor_name,
        u.email       AS actor_email,
        a.action,
        a.entity_type,
        a.entity_id,
        a.metadata,
        a.ip_address,
        a.created_at
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
    `;
    const conditions = [];
    const values     = [];

    if (user_id)    { conditions.push('a.user_id = ?');                      values.push(parseInt(user_id)); }
    if (action)     { conditions.push('a.action = ?');                        values.push(action); }
    if (start_date) { conditions.push('a.created_at >= ?');                   values.push(`${start_date} 00:00:00`); }
    if (end_date)   { conditions.push('a.created_at <= ?');                   values.push(`${end_date} 23:59:59`); }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');

    query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
    values.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, values);
    return rows.map(r => ({
      ...r,
      metadata: r.metadata ? JSON.parse(r.metadata) : null
    }));
  }

  /**
   * Fetch the complete audit trail for a specific entity.
   * Used by GET /audit-logs/entity/:entity_type/:entity_id
   */
  async findByEntity(entity_type, entity_id) {
    const [rows] = await pool.query(`
      SELECT
        a.id,
        a.user_id,
        u.name       AS actor_name,
        a.action,
        a.metadata,
        a.ip_address,
        a.created_at
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.entity_type = ? AND a.entity_id = ?
      ORDER BY a.created_at DESC
    `, [entity_type, parseInt(entity_id)]);

    return rows.map(r => ({
      ...r,
      metadata: r.metadata ? JSON.parse(r.metadata) : null
    }));
  }

  /**
   * Count total matching records (for pagination metadata).
   */
  async countAll({ user_id, action, start_date, end_date } = {}) {
    let query = 'SELECT COUNT(*) AS total FROM audit_logs a';
    const conditions = [];
    const values     = [];

    if (user_id)    { conditions.push('a.user_id = ?');    values.push(parseInt(user_id)); }
    if (action)     { conditions.push('a.action = ?');     values.push(action); }
    if (start_date) { conditions.push('a.created_at >= ?'); values.push(`${start_date} 00:00:00`); }
    if (end_date)   { conditions.push('a.created_at <= ?'); values.push(`${end_date} 23:59:59`); }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');

    const [rows] = await pool.query(query, values);
    return parseInt(rows[0].total) || 0;
  }
}

export default new AuditRepository();
