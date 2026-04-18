import accommodationService from './accommodation.service.js';

/**
 * AccommodationController
 * Thin coordination layer - delegates all logic to the service.
 * Follows the same pattern as existing controllers in the project.
 */
class AccommodationController {

  // ─────────────────────────────────────────────
  // ACCOMMODATION ROOMS
  // ─────────────────────────────────────────────

  async getRooms(req, res, next) {
    try {
      const rooms = await accommodationService.getAllRooms(req.query);
      res.status(200).json({ success: true, data: rooms });
    } catch (err) { next(err); }
  }

  async getRoomById(req, res, next) {
    try {
      const room = await accommodationService.getRoomById(req.params.id);
      res.status(200).json({ success: true, data: room });
    } catch (err) { next(err); }
  }

  async createRoom(req, res, next) {
    try {
      const room = await accommodationService.createRoom(req.body, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(201).json({ success: true, data: room });
    } catch (err) { next(err); }
  }

  async updateRoom(req, res, next) {
    try {
      const room = await accommodationService.updateRoom(req.params.id, req.body, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(200).json({ success: true, data: room });
    } catch (err) { next(err); }
  }

  async deleteRoom(req, res, next) {
    try {
      await accommodationService.deleteRoom(req.params.id, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(200).json({ success: true, message: 'Accommodation room deleted successfully' });
    } catch (err) { next(err); }
  }

  // ─────────────────────────────────────────────
  // AMENITIES
  // ─────────────────────────────────────────────

  async getAmenities(req, res, next) {
    try {
      const amenities = await accommodationService.getAmenities();
      res.status(200).json({ success: true, data: amenities });
    } catch (err) { next(err); }
  }

  async createAmenity(req, res, next) {
    try {
      const amenity = await accommodationService.createAmenity(req.body, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(201).json({ success: true, data: amenity });
    } catch (err) { next(err); }
  }

  // ─────────────────────────────────────────────
  // CHECK-IN / CHECKOUT
  // ─────────────────────────────────────────────

  async checkIn(req, res, next) {
    try {
      const result = await accommodationService.checkIn(req.body, req.user, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  }

  async checkOut(req, res, next) {
    try {
      const stay = await accommodationService.checkOut(req.params.stay_id, req.user, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(200).json({ success: true, data: stay });
    } catch (err) { next(err); }
  }

  // ─────────────────────────────────────────────
  // STAYS
  // ─────────────────────────────────────────────

  async getStays(req, res, next) {
    try {
      const stays = await accommodationService.getStays(req.user, req.query);
      res.status(200).json({ success: true, data: stays });
    } catch (err) { next(err); }
  }

  async getStayById(req, res, next) {
    try {
      const stay = await accommodationService.getStayById(req.params.id, req.user);
      res.status(200).json({ success: true, data: stay });
    } catch (err) { next(err); }
  }

  // ─────────────────────────────────────────────
  // BILL
  // ─────────────────────────────────────────────

  async getBill(req, res, next) {
    try {
      const bill = await accommodationService.getBill(req.params.stay_id, req.user);
      res.status(200).json({ success: true, data: bill });
    } catch (err) { next(err); }
  }

  // ─────────────────────────────────────────────
  // AMENITY BOOKINGS
  // ─────────────────────────────────────────────

  async bookAmenity(req, res, next) {
    try {
      const booking = await accommodationService.bookAmenity(req.user, req.body, {
        userId:    req.user.user_id,
        ipAddress: req.ip
      });
      res.status(201).json({ success: true, data: booking });
    } catch (err) { next(err); }
  }

  async getMyAmenityBookings(req, res, next) {
    try {
      const bookings = await accommodationService.getAmenityBookings(req.user);
      res.status(200).json({ success: true, data: bookings });
    } catch (err) { next(err); }
  }

  async getAllAmenityBookings(req, res, next) {
    try {
      const bookings = await accommodationService.getAllAmenityBookingsAdmin();
      res.status(200).json({ success: true, data: bookings });
    } catch (err) { next(err); }
  }

  async updateAmenityBooking(req, res, next) {
    try {
      const result = await accommodationService.updateAmenityBookingStatus(
        req.params.id, 
        req.body.status, 
        req.user, 
        { userId: req.user.user_id, ipAddress: req.ip }
      );
      res.status(200).json({ success: true, data: result });
    } catch (err) { next(err); }
  }
}

export default new AccommodationController();
