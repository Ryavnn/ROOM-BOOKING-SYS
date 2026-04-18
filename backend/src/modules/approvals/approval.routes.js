import express from 'express';
import approvalController from './approval.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';

const router = express.Router();

// Both endpoints require authentication AND admin role
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// PUT /api/v1/bookings/:id/approve
router.put('/:id/approve', approvalController.approveBooking.bind(approvalController));

// PUT /api/v1/bookings/:id/reject
router.put('/:id/reject', approvalController.rejectBooking.bind(approvalController));

export default router;
