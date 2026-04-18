import approvalRepository from './approval.repository.js';
import triggerNotification from '../../utils/triggerNotification.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

class ApprovalService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  // ─────────────────────────────────────────────
  // APPROVE BOOKING
  // ─────────────────────────────────────────────

  async approveBooking(bookingId, adminNotes, auditContext = {}) {
    // ── 1. Fetch booking ─────────────────────────────────────────
    const booking = await approvalRepository.findBookingById(bookingId);
    if (!booking) {
      this._throw('Booking not found', 404);
    }

    // ── 2. Lifecycle guard: only pending bookings can be approved ─
    if (booking.status !== 'pending') {
      this._throw(
        `Booking cannot be approved — current status is "${booking.status}". Only pending bookings can be approved.`,
        400
      );
    }

    // ── 3. APPROVAL OVERLAP RE-CHECK ─────────────────────────────
    // Critical: between booking creation and now, another booking for
    // the same slot may have already been approved. We must recheck
    // against APPROVED-only bookings (not pending ones).
    const conflicts = await approvalRepository.findApprovedOverlapping(
      booking.room_id,
      booking.start_datetime,
      booking.end_datetime,
      booking.id
    );

    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      this._throw(
        `Cannot approve — room "${booking.room_name}" has a conflicting approved booking `
        + `from ${conflict.start_datetime} to ${conflict.end_datetime}`,
        409
      );
    }

    // ── 4. Transition status → approved ──────────────────────────
    await approvalRepository.updateStatus(booking.id, 'approved', adminNotes || null);

    // ── 5. Notification hook — now wired to Notification Module ──
    triggerNotification(
      booking.user_id,
      booking.id,
      'booking_approved',
      `Your booking for "${booking.room_name}" on ${booking.start_datetime} has been approved.`
    );

    logAuditEvent({
      userId:     auditContext.userId,
      action:     'booking_approved',
      entityType: 'booking',
      entityId:   booking.id,
      metadata:   { admin_notes: adminNotes || null, room_name: booking.room_name },
      ipAddress:  auditContext.ipAddress
    });

    // ── 7. Return fresh booking state ────────────────────────────
    return approvalRepository.findBookingById(booking.id);
  }

  // ─────────────────────────────────────────────
  // REJECT BOOKING
  // ─────────────────────────────────────────────

  async rejectBooking(bookingId, adminNotes, auditContext = {}) {
    // ── 1. Fetch booking ─────────────────────────────────────────
    const booking = await approvalRepository.findBookingById(bookingId);
    if (!booking) {
      this._throw('Booking not found', 404);
    }

    // ── 2. Lifecycle guard: only pending bookings can be rejected ─
    // Once rejected, a booking is terminal — no further transitions
    if (booking.status !== 'pending') {
      this._throw(
        `Booking cannot be rejected — current status is "${booking.status}". Only pending bookings can be rejected.`,
        400
      );
    }

    // ── 3. Transition status → rejected ──────────────────────────
    await approvalRepository.updateStatus(booking.id, 'rejected', adminNotes || null);

    // ── 4. Notification hook — now wired to Notification Module ──
    triggerNotification(
      booking.user_id,
      booking.id,
      'booking_rejected',
      `Your booking for "${booking.room_name}" on ${booking.start_datetime} has been rejected. `
      + (adminNotes ? `Reason: ${adminNotes}` : 'No reason provided.')
    );

    logAuditEvent({
      userId:     auditContext.userId,
      action:     'booking_rejected',
      entityType: 'booking',
      entityId:   booking.id,
      metadata:   { admin_notes: adminNotes || null, room_name: booking.room_name },
      ipAddress:  auditContext.ipAddress
    });

    // ── 6. Return updated booking ──────────────────────────────
    return approvalRepository.findBookingById(booking.id);
  }
}

export default new ApprovalService();
