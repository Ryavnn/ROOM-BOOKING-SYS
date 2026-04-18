import express from 'express';
import notificationController from './notification.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

// IMPORTANT: /read-all MUST come before /:id/read
// to prevent Express matching "read-all" as the :id param
router.put('/read-all', notificationController.markAllAsRead.bind(notificationController));

router.get('/', notificationController.getNotifications.bind(notificationController));
router.put('/:id/read', notificationController.markAsRead.bind(notificationController));

export default router;
