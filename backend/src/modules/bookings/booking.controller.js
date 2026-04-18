import bookingService from './booking.service.js';
import { createBookingSchema, bookingFilterSchema } from './booking.validation.js';

class BookingController {

  /**
   * POST /api/v1/bookings
   */
  async createBooking(req, res, next) {
    try {
      // Validate request body
      const { error, value } = createBookingSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      // CRITICAL: user_id comes from the JWT payload — never from the request body
      const userId = req.user.user_id;
      const booking = await bookingService.createBooking(userId, value, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });

      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: { booking }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/bookings
   * Supports filters: ?status=pending&room_id=1&date=2026-04-05
   */
  async getBookings(req, res, next) {
    try {
      // Validate query params
      const { error, value: filters } = bookingFilterSchema.validate(req.query);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const bookings = await bookingService.getBookings(req.user, filters);

      res.status(200).json({
        success: true,
        message: 'Bookings fetched successfully',
        data: { bookings, count: bookings.length }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/bookings/:id
   */
  async getBooking(req, res, next) {
    try {
      const booking = await bookingService.getBookingById(req.params.id, req.user);

      res.status(200).json({
        success: true,
        message: 'Booking fetched successfully',
        data: { booking }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }

  /**
   * DELETE /api/v1/bookings/:id
   * Soft-deletes via status = 'cancelled'
   */
  async cancelBooking(req, res, next) {
    try {
      const result = await bookingService.cancelBooking(req.params.id, req.user, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: result
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }
}

export default new BookingController();
