import express from 'express';
import accommodationController from './accommodation.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';
import {
  validateCreateRoom,
  validateCheckIn,
  validateAmenityBooking,
  validateCreateAmenity
} from './accommodation.validation.js';

const router = express.Router();

// All accommodation routes require authentication
router.use(authMiddleware);

/**
 * Helper: runs a validation function and short-circuits with 422 if invalid.
 */
const validate = (fn) => (req, res, next) => {
  const errors = fn(req.body);
  if (errors.length > 0) {
    return res.status(422).json({ success: false, message: errors[0], errors });
  }
  next();
};

// ─────────────────────────────────────────────
// ACCOMMODATION ROOMS — Admin CRUD + Guest read
// ─────────────────────────────────────────────
router.get('/rooms', accommodationController.getRooms.bind(accommodationController));
router.get('/rooms/:id', accommodationController.getRoomById.bind(accommodationController));
router.post('/rooms',
  roleMiddleware(['admin']),
  validate(validateCreateRoom),
  accommodationController.createRoom.bind(accommodationController)
);
router.put('/rooms/:id',
  roleMiddleware(['admin']),
  accommodationController.updateRoom.bind(accommodationController)
);
router.delete('/rooms/:id',
  roleMiddleware(['admin']),
  accommodationController.deleteRoom.bind(accommodationController)
);

// ─────────────────────────────────────────────
// AMENITIES CATALOG
// ─────────────────────────────────────────────
router.get('/amenities', accommodationController.getAmenities.bind(accommodationController));
router.post('/amenities',
  roleMiddleware(['admin']),
  validate(validateCreateAmenity),
  accommodationController.createAmenity.bind(accommodationController)
);

// ─────────────────────────────────────────────
// CHECK-IN — Admin only
// ─────────────────────────────────────────────
router.post('/checkin',
  roleMiddleware(['admin']),
  validate(validateCheckIn),
  accommodationController.checkIn.bind(accommodationController)
);

// ─────────────────────────────────────────────
// STAYS — Admin sees all; Guest sees own
// ─────────────────────────────────────────────
router.get('/stays', accommodationController.getStays.bind(accommodationController));
router.get('/stays/:id', accommodationController.getStayById.bind(accommodationController));

// ─────────────────────────────────────────────
// BILL — Admin + Guest (own bill only)
// ─────────────────────────────────────────────
router.get('/stays/:stay_id/bill', accommodationController.getBill.bind(accommodationController));

// ─────────────────────────────────────────────
// CHECKOUT — Admin only
// ─────────────────────────────────────────────
router.post('/stays/:stay_id/checkout',
  roleMiddleware(['admin']),
  accommodationController.checkOut.bind(accommodationController)
);

// ─────────────────────────────────────────────
// AMENITY BOOKINGS — Guest self-serve & Admin manage
// ─────────────────────────────────────────────
router.post('/amenity-bookings',
  roleMiddleware(['guest']),
  validate(validateAmenityBooking),
  accommodationController.bookAmenity.bind(accommodationController)
);
router.get('/amenity-bookings',
  roleMiddleware(['guest']),
  accommodationController.getMyAmenityBookings.bind(accommodationController)
);
router.get('/amenity-bookings/all',
  roleMiddleware(['admin']),
  accommodationController.getAllAmenityBookings.bind(accommodationController)
);
router.put('/amenity-bookings/:id/status',
  roleMiddleware(['admin']),
  accommodationController.updateAmenityBooking.bind(accommodationController)
);

export default router;
