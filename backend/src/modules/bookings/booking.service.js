import bookingRepository from './booking.repository.js';
import roomRepository from '../rooms/room.repository.js';
import triggerNotification from '../../utils/triggerNotification.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

class BookingService {

  /**
   * Throw a formatted error with an HTTP status code attached.
   */
  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  // ─────────────────────────────────────────────
  // CREATE BOOKING
  // ─────────────────────────────────────────────

  async createBooking(userId, bookingData, auditContext = {}) {
    const { room_id, start_datetime, end_datetime, purpose, attendees } = bookingData;

    const start = new Date(start_datetime);
    const end   = new Date(end_datetime);
    const now   = new Date();

    // ── 1. Temporal Validation ─────────────────────────────────────────────
    if (start >= end) {
      this._throw('Start datetime must be before end datetime', 400);
    }
    if (start <= now) {
      this._throw('Booking start time must be in the future', 400);
    }

    // ── 2. Room Existence & Condition Check ────────────────────────────────
    const room = await roomRepository.findById(room_id);
    if (!room) {
      this._throw('Room not found', 404);
    }
    if (room.status === 'maintenance') {
      this._throw(`Room "${room.name}" is currently under maintenance and cannot be booked`, 400);
    }

    // ── 3. Capacity Check ──────────────────────────────────────────────────
    if (attendees > room.capacity) {
      this._throw(
        `Attendee count (${attendees}) exceeds room capacity (${room.capacity})`,
        400
      );
    }

    // Standardizing to Date objects for the repository ensures the DB driver
    // handles timezone/ISO strings correctly.
    const conflicts = await bookingRepository.findOverlapping(
      room_id,
      start,
      end
    );

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      this._throw(
        `Room "${room.name}" is already booked from ${conflict.start_datetime} to ${conflict.end_datetime}`,
        409 // Conflict
      );
    }

    // ── 5. Create — status always starts as 'pending' ─────────────────────
    // CRITICAL: user_id is taken from the authenticated JWT, never from the request body
    const newId = await bookingRepository.create({
      user_id: userId,
      room_id,
      start_datetime: start,
      end_datetime:   end,
      purpose,
      attendees
    });

    const newBooking = await bookingRepository.findById(newId);

    // ── 6. Notify user that booking request was submitted ─────────────────
    triggerNotification(
      userId,
      newId,
      'booking_created',
      `Your booking request for "${room.name}" on ${start_datetime} has been submitted and is pending approval.`
    );

    // ── 7. Audit log ──────────────────────────────────────────────
    logAuditEvent({
      userId,
      action:     'booking_created',
      entityType: 'booking',
      entityId:   newId,
      metadata:   { room_id, start_datetime, end_datetime, attendees, purpose },
      ipAddress:  auditContext.ipAddress
    });

    return newBooking;
  }

  // ─────────────────────────────────────────────
  // GET BOOKINGS (LIST)
  // ─────────────────────────────────────────────

  async getBookings(requestingUser, filters = {}) {
    // If 'all' is true, don't restrict by user_id (public calendar view)
    // Non-admins see only their own bookings unless explicit 'all' view is requested
    if (requestingUser.role !== 'admin' && !filters.all) {
      filters.user_id = requestingUser.user_id;
    }

    // Remove the 'all' flag before passing to repository as it's not a DB column
    delete filters.all;
    
    return bookingRepository.findAll(filters);
  }

  // ─────────────────────────────────────────────
  // GET SINGLE BOOKING
  // ─────────────────────────────────────────────

  async getBookingById(id, requestingUser) {
    const booking = await bookingRepository.findById(id);

    if (!booking) {
      this._throw('Booking not found', 404);
    }

    // Non-admins can only view their own bookings
    if (requestingUser.role !== 'admin' && booking.user_id !== requestingUser.user_id) {
      this._throw('Forbidden: You do not have access to this booking', 403);
    }

    return booking;
  }

  // ─────────────────────────────────────────────
  // CANCEL BOOKING
  // ─────────────────────────────────────────────

  async cancelBooking(id, requestingUser, auditContext = {}) {
    const booking = await bookingRepository.findById(id);

    if (!booking) {
      this._throw('Booking not found', 404);
    }

    // ── Ownership check for non-admins
    if (requestingUser.role !== 'admin' && booking.user_id !== requestingUser.user_id) {
      this._throw('Forbidden: You can only cancel your own bookings', 403);
    }

    // ── Only cancellable bookings are pending or approved
    if (!['pending', 'approved'].includes(booking.status)) {
      this._throw(
        `Booking cannot be cancelled — current status is "${booking.status}"`,
        400
      );
    }

    // ── Non-admins cannot cancel bookings that have already started
    if (requestingUser.role !== 'admin') {
      const now = new Date();
      if (new Date(booking.start_datetime) <= now) {
        this._throw('Cannot cancel a booking that has already started or passed', 400);
      }
    }

    // ── Soft delete via status update
    await bookingRepository.updateStatus(id, 'cancelled');

    // ── Notify user of cancellation ───────────────────────────────
    triggerNotification(
      booking.user_id,
      parseInt(id),
      'booking_cancelled',
      `Your booking for "${booking.room_name}" on ${booking.start_datetime} has been cancelled.`
    );

    // ── Audit log ──────────────────────────────────────────────────
    logAuditEvent({
      userId:     requestingUser.user_id,
      action:     'booking_cancelled',
      entityType: 'booking',
      entityId:   parseInt(id),
      metadata:   { previous_status: booking.status, cancelled_by_role: requestingUser.role },
      ipAddress:  auditContext.ipAddress
    });

    return { id, status: 'cancelled' };
  }
}

export default new BookingService();
