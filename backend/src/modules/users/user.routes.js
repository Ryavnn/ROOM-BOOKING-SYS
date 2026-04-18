import express from 'express';
import userController from './user.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';

const router = express.Router();

// Apply auth middleware to ALL routes in this block
router.use(authMiddleware);

// --- Bonus `me` endpoint ---
router.get('/me', userController.getMe.bind(userController));

// --- Admin Only Flow ---
// Requires robust admin JWT validation
router.get('/', roleMiddleware(['admin']), userController.getAllUsers.bind(userController));
router.post('/', roleMiddleware(['admin']), userController.createUser.bind(userController));
router.delete('/:id', roleMiddleware(['admin']), userController.deleteUser.bind(userController));

// --- Admin or Specific Regular User Flow ---
// Controller service layer inherently validates if regular user owns the requested ID ID
router.get('/:id', userController.getUser.bind(userController));
router.put('/:id', userController.updateUser.bind(userController));

export default router;
