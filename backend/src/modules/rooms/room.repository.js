import pool from '../../database/connection.js';

class RoomRepository {
  /**
   * Fetch all rooms with optional filter conditions
   * @param {Object} filters - { capacity, type, status }
   */
  async findAll(filters = {}) {
    let query = 'SELECT * FROM rooms';
    const conditions = [];
    const values = [];

    // Dynamically build WHERE clause based on provided filters
    if (filters.capacity) {
      conditions.push('capacity >= ?');
      values.push(parseInt(filters.capacity));
    }
    if (filters.type) {
      conditions.push('type = ?');
      values.push(filters.type);
    }
    if (filters.status) {
      conditions.push('status = ?');
      values.push(filters.status);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.query(query, values);
    return rows;
  }

  /**
   * Find a room by its primary key
   */
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM rooms WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Find a room by its name (for uniqueness enforcement)
   */
  async findByName(name) {
    const [rows] = await pool.query('SELECT * FROM rooms WHERE name = ?', [name]);
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Create a new room record
   * @param {Object} roomData - { name, capacity, type, equipment (serialized), status }
   */
  async create(roomData) {
    const { name, capacity, type, equipment, status } = roomData;
    const [result] = await pool.query(
      'INSERT INTO rooms (name, capacity, type, equipment, status) VALUES (?, ?, ?, ?, ?)',
      [name, capacity, type, equipment, status]
    );
    return result.insertId;
  }

  /**
   * Partially update a room using a dynamic field builder
   */
  async update(id, updateData) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    if (fields.length === 0) return 0;

    values.push(id);
    const query = `UPDATE rooms SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await pool.query(query, values);
    return result.affectedRows;
  }

  /**
   * Hard delete a room record
   */
  async delete(id) {
    const [result] = await pool.query('DELETE FROM rooms WHERE id = ?', [id]);
    return result.affectedRows;
  }
}

export default new RoomRepository();
