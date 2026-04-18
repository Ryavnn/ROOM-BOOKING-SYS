import express from 'express';
import calendarController from './calendar.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = express.Router();

// All calendar routes require authentication
router.use(authMiddleware);

// IMPORTANT: /rooms must be declared before /:anything routes
// to prevent Express from treating "rooms" as a dynamic parameter
router.get('/rooms', calendarController.getRooms.bind(calendarController));

// Main calendar data endpoint
router.get('/', calendarController.getCalendarEvents.bind(calendarController));

export default router;
