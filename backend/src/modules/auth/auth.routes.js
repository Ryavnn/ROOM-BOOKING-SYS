import express from 'express';
import authController from './auth.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/login', authController.login.bind(authController));

// Protected routes
router.post('/logout', authMiddleware, authController.logout.bind(authController));
router.get('/me', authMiddleware, authController.getMe.bind(authController));

export default router;
