import express from 'express';
import roomController from './room.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';

const router = express.Router();

// All room routes require authentication
router.use(authMiddleware);

// ─────────────────────────────────────────────
// CRITICAL: /available must be declared BEFORE /:id
// Otherwise Express will interpret "available" as an :id param
// ─────────────────────────────────────────────
router.get('/available', roomController.getAvailableRooms.bind(roomController));

// Public (authenticated) routes — all users
router.get('/', roomController.getAllRooms.bind(roomController));
router.get('/:id', roomController.getRoom.bind(roomController));

// Admin-only write operations
router.post('/', roleMiddleware(['admin']), roomController.createRoom.bind(roomController));
router.put('/:id', roleMiddleware(['admin']), roomController.updateRoom.bind(roomController));
router.delete('/:id', roleMiddleware(['admin']), roomController.deleteRoom.bind(roomController));

export default router;
