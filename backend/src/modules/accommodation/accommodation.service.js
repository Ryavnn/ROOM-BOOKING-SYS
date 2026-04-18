import bcrypt from 'bcryptjs';
import accommodationRepository from './accommodation.repository.js';
import userRepository from '../users/user.repository.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

/**
 * AccommodationService
 * Core business logic for the hospitality/accommodation module.
 */
class AccommodationService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  _parseFeatures(room) {
    if (!room) return null;
    try {
      room.features = typeof room.features === 'string'
        ? JSON.parse(room.features)
        : room.features;
    } catch {
      room.features = room.features ? [room.features] : [];
    }
    return room;
  }

  _serializeFeatures(features = []) {
    return JSON.stringify(Array.isArray(features) ? features : [features]);
  }

  // ─────────────────────────────────────────────
  // ACCOMMODATION ROOMS
  // ─────────────────────────────────────────────

  async getAllRooms(filters = {}) {
    const rooms = await accommodationRepository.findAllRooms(filters);
    return rooms.map(r => this._parseFeatures(r));
  }

  async getRoomById(id) {
    const room = await accommodationRepository.findRoomById(id);
    if (!room) this._throw('Accommodation room not found', 404);
    return this._parseFeatures(room);
  }

  async createRoom(data, auditContext = {}) {
    const existing = await accommodationRepository.findRoomByNumber(data.room_number);
    if (existing) this._throw(`Room number "${data.room_number}" already exists`, 409);

    const payload = {
      ...data,
      features: data.features ? this._serializeFeatures(data.features) : null
    };

    const newId = await accommodationRepository.createRoom(payload);
    const newRoom = await this.getRoomById(newId);

    logAuditEvent({
      userId:     auditContext.userId,
      action:     'accom_room_created',
      entityType: 'accommodation_room',
      entityId:   newId,
      metadata:   { room_number: data.room_number, room_type: data.room_type },
      ipAddress:  auditContext.ipAddress
    });

    return newRoom;
  }

  async updateRoom(id, data, auditContext = {}) {
    const room = await accommodationRepository.findRoomById(id);
    if (!room) this._throw('Accommodation room not found', 404);

    const payload = { ...data };
    if (data.features !== undefined) {
      payload.features = this._serializeFeatures(data.features);
    }

    await accommodationRepository.updateRoom(id, payload);
    return this.getRoomById(id);
  }

  async deleteRoom(id, auditContext = {}) {
    const room = await accommodationRepository.findRoomById(id);
    if (!room) this._throw('Accommodation room not found', 404);
    if (room.status === 'occupied') {
      this._throw('Cannot delete a room that is currently occupied', 400);
    }
    await accommodationRepository.deleteRoom(id);
    return true;
  }

  // ─────────────────────────────────────────────
  // AMENITIES
  // ─────────────────────────────────────────────

  async getAmenities() {
    return accommodationRepository.findAllAmenities(true);
  }

  async createAmenity(data, auditContext = {}) {
    const newId = await accommodationRepository.createAmenity(data);
    return accommodationRepository.findAmenityById(newId);
  }

  // ─────────────────────────────────────────────
  // CHECK-IN — Admin creates guest account + stay + bill in one transaction
  // ─────────────────────────────────────────────

  async checkIn(checkInData, adminUser, auditContext = {}) {
    const { guest_name, guest_email, room_id, check_in_date, check_out_date, notes } = checkInData;

    // 1. Validate dates
    const checkIn  = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    if (checkOut <= checkIn) {
      this._throw('Check-out date must be after check-in date', 400);
    }
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    // 2. Validate room
    const room = await accommodationRepository.findRoomById(room_id);
    if (!room) this._throw('Accommodation room not found', 404);
    if (room.status !== 'available') {
      this._throw(`Room ${room.room_number} is not available (status: ${room.status})`, 400);
    }

    // 3. Create or fetch guest account
    let guest = await userRepository.findByEmail(guest_email);
    let tempPassword = null;

    if (!guest) {
      // Generate a temporary password for the guest
      tempPassword = Math.random().toString(36).slice(-8) + 'A1!';
      const salt   = await bcrypt.genSalt(10);
      const hash   = await bcrypt.hash(tempPassword, salt);

      const guestId = await userRepository.create({
        name:     guest_name,
        email:    guest_email,
        password: hash,
        role:     'guest'
      });
      guest = await userRepository.findById(guestId);
    } else if (guest.role !== 'guest') {
      // Existing system user trying to check in — disallow
      this._throw(`A system account with email "${guest_email}" already exists. Use a different email for the guest.`, 409);
    }

    // 4. Check guest has no active stay
    const existingStay = await accommodationRepository.findActiveStayByGuest(guest.id);
    if (existingStay) {
      this._throw(`Guest "${guest_name}" already has an active stay (Stay #${existingStay.id})`, 409);
    }

    // 5. Create stay record
    const stayId = await accommodationRepository.createStay({
      guest_id:       guest.id,
      room_id,
      checked_in_by:  adminUser.user_id,
      check_in_date,
      check_out_date,
      nights,
      room_rate:      room.price_per_night,
      notes
    });

    // 6. Mark room as occupied
    await accommodationRepository.updateRoom(room_id, { status: 'occupied' });

    // 7. Generate bill
    const roomCharges = parseFloat(room.price_per_night) * nights;
    await accommodationRepository.createBill({
      stay_id:      stayId,
      guest_id:     guest.id,
      room_charges: roomCharges
    });

    // 8. Audit log
    logAuditEvent({
      userId:     adminUser.user_id,
      action:     'guest_checked_in',
      entityType: 'stay',
      entityId:   stayId,
      metadata:   { guest_email, room_id, nights, room_charges: roomCharges },
      ipAddress:  auditContext.ipAddress
    });

    const stay = await accommodationRepository.findStayById(stayId);

    return {
      stay,
      guest: {
        id:            guest.id,
        name:          guest.name,
        email:         guest.email,
        role:          guest.role,
        tempPassword   // null if guest account already existed
      }
    };
  }

  // ─────────────────────────────────────────────
  // GET STAYS
  // ─────────────────────────────────────────────

  async getStays(requestingUser, filters = {}) {
    // Guests can only see their own stays
    if (requestingUser.role === 'guest') {
      filters.guest_id = requestingUser.user_id;
    }
    return accommodationRepository.findAllStays(filters);
  }

  async getStayById(id, requestingUser) {
    const stay = await accommodationRepository.findStayById(id);
    if (!stay) this._throw('Stay not found', 404);

    if (requestingUser.role === 'guest' && stay.guest_id !== requestingUser.user_id) {
      this._throw('Forbidden: You can only view your own stay', 403);
    }

    return stay;
  }

  // ─────────────────────────────────────────────
  // BILL
  // ─────────────────────────────────────────────

  async getBill(stay_id, requestingUser) {
    const stay = await accommodationRepository.findStayById(stay_id);
    if (!stay) this._throw('Stay not found', 404);

    if (requestingUser.role === 'guest' && stay.guest_id !== requestingUser.user_id) {
      this._throw('Forbidden: You can only view your own bill', 403);
    }

    const bill = await accommodationRepository.findBillByStay(stay_id);
    if (!bill) this._throw('Bill not found for this stay', 404);

    const amenityBookings = await accommodationRepository.findAmenityBookingsByStay(stay_id);

    return { stay, bill, amenityBookings };
  }

  // ─────────────────────────────────────────────
  // CHECKOUT — Admin action; finalizes the bill
  // ─────────────────────────────────────────────

  async checkOut(stay_id, adminUser, auditContext = {}) {
    const stay = await accommodationRepository.findStayById(stay_id);
    if (!stay) this._throw('Stay not found', 404);
    if (stay.status !== 'active') {
      this._throw(`Stay is already "${stay.status}" — cannot check out again`, 400);
    }

    // Recalculate final amenity charges
    const amenityTotal = await accommodationRepository.sumAmenityChargesForStay(stay_id);

    // Update bill: set amenity charges, settle it
    await accommodationRepository.updateBill(stay_id, {
      amenity_charges: amenityTotal,
      status:          'settled',
      settled_at:      new Date()
    });

    // Update stay: set checked_out + actual_checkout datetime
    await accommodationRepository.updateStay(stay_id, {
      status:          'checked_out',
      actual_checkout: new Date()
    });

    // Free the room
    await accommodationRepository.updateRoom(stay.room_id, { status: 'available' });

    logAuditEvent({
      userId:     adminUser.user_id,
      action:     'guest_checked_out',
      entityType: 'stay',
      entityId:   parseInt(stay_id),
      metadata:   { guest_id: stay.guest_id, room_id: stay.room_id, amenityTotal },
      ipAddress:  auditContext.ipAddress
    });

    return accommodationRepository.findStayById(stay_id);
  }

  // ─────────────────────────────────────────────
  // AMENITY BOOKINGS — Guest self-serve
  // ─────────────────────────────────────────────

  async bookAmenity(guestUser, data, auditContext = {}) {
    const { amenity_id, quantity, booked_for, notes } = data;

    // 1. Guest must have an active stay
    const activeStay = await accommodationRepository.findActiveStayByGuest(guestUser.user_id);
    if (!activeStay) {
      this._throw('You do not have an active stay to book amenities for', 400);
    }

    // 2. Amenity must exist and be active
    const amenity = await accommodationRepository.findAmenityById(amenity_id);
    if (!amenity || !amenity.is_active) {
      this._throw('Amenity not found or not currently available', 404);
    }

    // 3. Create booking
    const bookingId = await accommodationRepository.createAmenityBooking({
      stay_id:   activeStay.id,
      guest_id:  guestUser.user_id,
      amenity_id,
      quantity:  quantity || 1,
      unit_price: amenity.price,
      booked_for,
      notes
    });

    // 4. Recompute amenity_charges on the bill
    const newTotal = await accommodationRepository.sumAmenityChargesForStay(activeStay.id);
    await accommodationRepository.updateBill(activeStay.id, { amenity_charges: newTotal });

    logAuditEvent({
      userId:     guestUser.user_id,
      action:     'amenity_booked',
      entityType: 'amenity_booking',
      entityId:   bookingId,
      metadata:   { amenity_id, quantity, stay_id: activeStay.id },
      ipAddress:  auditContext.ipAddress
    });

    const bookings = await accommodationRepository.findAmenityBookingsByStay(activeStay.id);
    return bookings.find(b => b.id === bookingId);
  }

  async getAmenityBookings(requestingUser) {
    // Guests only see their own stay's bookings; admins see via stay filter
    if (requestingUser.role === 'guest') {
      const activeStay = await accommodationRepository.findActiveStayByGuest(requestingUser.user_id);
      if (!activeStay) return [];
      return accommodationRepository.findAmenityBookingsByStay(activeStay.id);
    }
    // For admins this is queried per-stay via GET /stays/:id/bill
    this._throw('Use GET /stays/:id/bill to view amenity bookings for a specific stay', 400);
  }

  async getAllAmenityBookingsAdmin() {
    return accommodationRepository.findAllAmenityBookingsAdmin();
  }

  async updateAmenityBookingStatus(bookingId, status, adminUser, auditContext = {}) {
    // We need to fetch the booking manually first to find its stay
    // Actually, findAllAmenityBookingsAdmin is available, but let's query it directly via admin query or stays...
    // Let's add a fast fetch by id if possible. But wait, updateAmenityBookingStatus doesn't natively return the `stay_id` without joining it.
    // Let's just run an ad-hoc query for the booking to get its stay_id, or we can use the repository.
    // Let's implement an ad-hoc find inside the query, or just use the pool if necessary. We forgot findAmenityBookingById in repo.
    const bookings = await accommodationRepository.findAllAmenityBookingsAdmin();
    const booking = bookings.find(b => parseInt(b.id) === parseInt(bookingId));
    
    if (!booking) {
      this._throw('Amenity booking not found', 404);
    }

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      this._throw('Invalid status', 400);
    }

    await accommodationRepository.updateAmenityBookingStatus(bookingId, status);

    // Recompute amenity_charges on the bill since its status changed
    const newTotal = await accommodationRepository.sumAmenityChargesForStay(booking.stay_id);
    await accommodationRepository.updateBill(booking.stay_id, { amenity_charges: newTotal });

    logAuditEvent({
      userId:     adminUser.user_id,
      action:     'amenity_status_updated',
      entityType: 'amenity_booking',
      entityId:   bookingId,
      metadata:   { new_status: status, total_charges_updated: newTotal },
      ipAddress:  auditContext.ipAddress
    });

    return { success: true, newStatus: status };
  }
}

export default new AccommodationService();
