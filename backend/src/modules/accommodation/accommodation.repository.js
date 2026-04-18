import pool from '../../database/connection.js';

/**
 * AccommodationRepository
 * Handles all data access for the accommodation module:
 * — accommodation_rooms
 * — accommodation_amenities
 * — stays
 * — stay_bills
 * — amenity_bookings
 */
class AccommodationRepository {

  // ─────────────────────────────────────────────
  // ACCOMMODATION ROOMS
  // ─────────────────────────────────────────────

  async findAllRooms(filters = {}) {
    let query = 'SELECT * FROM accommodation_rooms';
    const conditions = [];
    const values = [];

    if (filters.status) {
      conditions.push('status = ?');
      values.push(filters.status);
    }
    if (filters.room_type) {
      conditions.push('room_type = ?');
      values.push(filters.room_type);
    }
    if (filters.capacity) {
      conditions.push('capacity >= ?');
      values.push(parseInt(filters.capacity));
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY room_number ASC';

    const [rows] = await pool.query(query, values);
    return rows;
  }

  async findRoomById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM accommodation_rooms WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  async findRoomByNumber(room_number) {
    const [rows] = await pool.query(
      'SELECT * FROM accommodation_rooms WHERE room_number = ?',
      [room_number]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  async createRoom(data) {
    const { room_number, room_type, floor, price_per_night, capacity, description, features, status } = data;
    const [result] = await pool.query(
      `INSERT INTO accommodation_rooms
        (room_number, room_type, floor, price_per_night, capacity, description, features, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [room_number, room_type, floor || 1, price_per_night, capacity || 1, description || null, features, status || 'available']
    );
    return result.insertId;
  }

  async updateRoom(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
    if (fields.length === 0) return 0;
    values.push(id);
    const [result] = await pool.query(
      `UPDATE accommodation_rooms SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows;
  }

  async deleteRoom(id) {
    const [result] = await pool.query('DELETE FROM accommodation_rooms WHERE id = ?', [id]);
    return result.affectedRows;
  }

  // ─────────────────────────────────────────────
  // AMENITIES
  // ─────────────────────────────────────────────

  async findAllAmenities(activeOnly = true) {
    const query = activeOnly
      ? 'SELECT * FROM accommodation_amenities WHERE is_active = TRUE ORDER BY name ASC'
      : 'SELECT * FROM accommodation_amenities ORDER BY name ASC';
    const [rows] = await pool.query(query);
    return rows;
  }

  async findAmenityById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM accommodation_amenities WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  async createAmenity(data) {
    const { name, description, price, unit } = data;
    const [result] = await pool.query(
      'INSERT INTO accommodation_amenities (name, description, price, unit) VALUES (?, ?, ?, ?)',
      [name, description || null, price, unit || 'per session']
    );
    return result.insertId;
  }

  // ─────────────────────────────────────────────
  // STAYS
  // ─────────────────────────────────────────────

  async findAllStays(filters = {}) {
    let query = `
      SELECT
        s.*,
        u.name        AS guest_name,
        u.email       AS guest_email,
        a.name        AS admin_name,
        r.room_number AS room_number,
        r.room_type   AS room_type,
        b.total_amount,
        b.status      AS bill_status
      FROM stays s
      JOIN users u               ON s.guest_id = u.id
      JOIN users a               ON s.checked_in_by = a.id
      JOIN accommodation_rooms r ON s.room_id = r.id
      LEFT JOIN stay_bills b     ON b.stay_id = s.id
    `;
    const conditions = [];
    const values = [];

    if (filters.guest_id) {
      conditions.push('s.guest_id = ?');
      values.push(filters.guest_id);
    }
    if (filters.status) {
      conditions.push('s.status = ?');
      values.push(filters.status);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY s.created_at DESC';

    const [rows] = await pool.query(query, values);
    return rows;
  }

  async findStayById(id) {
    const query = `
      SELECT
        s.*,
        u.name        AS guest_name,
        u.email       AS guest_email,
        a.name        AS admin_name,
        r.room_number AS room_number,
        r.room_type   AS room_type,
        b.id          AS bill_id,
        b.room_charges,
        b.amenity_charges,
        b.total_amount,
        b.status      AS bill_status,
        b.settled_at
      FROM stays s
      JOIN users u               ON s.guest_id = u.id
      JOIN users a               ON s.checked_in_by = a.id
      JOIN accommodation_rooms r ON s.room_id = r.id
      LEFT JOIN stay_bills b     ON b.stay_id = s.id
      WHERE s.id = ?
    `;
    const [rows] = await pool.query(query, [id]);
    return rows.length > 0 ? rows[0] : null;
  }

  async findActiveStayByGuest(guest_id) {
    const [rows] = await pool.query(
      `SELECT s.* FROM stays s WHERE s.guest_id = ? AND s.status = 'active' LIMIT 1`,
      [guest_id]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  async createStay(data) {
    const { guest_id, room_id, checked_in_by, check_in_date, check_out_date, nights, room_rate, notes } = data;
    const [result] = await pool.query(
      `INSERT INTO stays
        (guest_id, room_id, checked_in_by, check_in_date, check_out_date, nights, room_rate, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [guest_id, room_id, checked_in_by, check_in_date, check_out_date, nights, room_rate, notes || null]
    );
    return result.insertId;
  }

  async updateStay(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
    if (fields.length === 0) return 0;
    values.push(id);
    const [result] = await pool.query(
      `UPDATE stays SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows;
  }

  // ─────────────────────────────────────────────
  // BILLS
  // ─────────────────────────────────────────────

  async createBill(data) {
    const { stay_id, guest_id, room_charges } = data;
    const [result] = await pool.query(
      `INSERT INTO stay_bills (stay_id, guest_id, room_charges, amenity_charges, status)
       VALUES (?, ?, ?, 0.00, 'open')`,
      [stay_id, guest_id, room_charges]
    );
    return result.insertId;
  }

  async findBillByStay(stay_id) {
    const [rows] = await pool.query(
      'SELECT * FROM stay_bills WHERE stay_id = ?',
      [stay_id]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  async updateBill(stay_id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
    if (fields.length === 0) return 0;
    values.push(stay_id);
    const [result] = await pool.query(
      `UPDATE stay_bills SET ${fields.join(', ')} WHERE stay_id = ?`,
      values
    );
    return result.affectedRows;
  }

  // ─────────────────────────────────────────────
  // AMENITY BOOKINGS
  // ─────────────────────────────────────────────

  async findAmenityBookingsByStay(stay_id) {
    const query = `
      SELECT
        ab.*,
        am.name        AS amenity_name,
        am.description AS amenity_description,
        am.unit        AS amenity_unit
      FROM amenity_bookings ab
      JOIN accommodation_amenities am ON ab.amenity_id = am.id
      WHERE ab.stay_id = ?
      ORDER BY ab.created_at DESC
    `;
    const [rows] = await pool.query(query, [stay_id]);
    return rows;
  }

  async findAllAmenityBookingsAdmin() {
    const query = `
      SELECT
        ab.*,
        am.name        AS amenity_name,
        u.name         AS guest_name,
        r.room_number  AS room_number
      FROM amenity_bookings ab
      JOIN accommodation_amenities am ON ab.amenity_id = am.id
      JOIN stays s ON ab.stay_id = s.id
      JOIN accommodation_rooms r ON s.room_id = r.id
      JOIN users u ON ab.guest_id = u.id
      ORDER BY ab.status DESC, ab.created_at DESC
    `;
    const [rows] = await pool.query(query);
    return rows;
  }

  async updateAmenityBookingStatus(id, status) {
    const [result] = await pool.query(
      `UPDATE amenity_bookings SET status = ? WHERE id = ?`,
      [status, id]
    );
    return result.affectedRows;
  }


  async createAmenityBooking(data) {
    const { stay_id, guest_id, amenity_id, quantity, unit_price, booked_for, notes } = data;
    const [result] = await pool.query(
      `INSERT INTO amenity_bookings
        (stay_id, guest_id, amenity_id, quantity, unit_price, booked_for, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [stay_id, guest_id, amenity_id, quantity, unit_price, booked_for || null, notes || null]
    );
    return result.insertId;
  }

  async sumAmenityChargesForStay(stay_id) {
    const [rows] = await pool.query(
      `SELECT COALESCE(SUM(total_price), 0) AS total
       FROM amenity_bookings
       WHERE stay_id = ? AND status != 'cancelled'`,
      [stay_id]
    );
    return parseFloat(rows[0].total);
  }
}

export default new AccommodationRepository();
