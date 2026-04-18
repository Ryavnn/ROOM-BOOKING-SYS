import express from 'express';
import reportsController from './reports.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';

const router = express.Router();

// All report endpoints require authentication AND admin role
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

router.get('/bookings',   reportsController.getBookingSummary.bind(reportsController));
router.get('/rooms',      reportsController.getRoomUsage.bind(reportsController));
router.get('/users',      reportsController.getUserActivity.bind(reportsController));
router.get('/peak-times', reportsController.getPeakTimes.bind(reportsController));
router.get('/export',     reportsController.exportCSV.bind(reportsController));

export default router;
