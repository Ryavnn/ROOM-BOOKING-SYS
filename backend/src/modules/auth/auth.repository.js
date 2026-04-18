import pool from '../../database/connection.js';

class AuthRepository {
  /**
   * Find a user by their email address
   * @param {string} email
   * @returns {Promise<Object|null>} User object or null if not found
   */
  async findUserByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await pool.query(query, [email]);
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Find a user by their ID
   * @param {number} id
   * @returns {Promise<Object|null>} User object or null if not found
   */
  async findUserById(id) {
    const query = 'SELECT id, name, email, role FROM users WHERE id = ?';
    const [rows] = await pool.query(query, [id]);
    return rows.length > 0 ? rows[0] : null;
  }
}

export default new AuthRepository();
