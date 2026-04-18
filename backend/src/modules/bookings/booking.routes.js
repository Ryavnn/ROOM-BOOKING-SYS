import express from 'express';
import bookingController from './booking.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = express.Router();

// All booking routes require a valid JWT
router.use(authMiddleware);

// Create a new booking (any authenticated user)
router.post('/', bookingController.createBooking.bind(bookingController));

// Get all bookings
// Admin → all bookings | User → own bookings (enforced in service)
router.get('/', bookingController.getBookings.bind(bookingController));

// Get single booking (ownership enforced in service)
router.get('/:id', bookingController.getBooking.bind(bookingController));

// Cancel booking (ownership + future-time enforced in service)
// Uses DELETE method but performs a soft-delete (status = 'cancelled')
router.delete('/:id', bookingController.cancelBooking.bind(bookingController));

export default router;
