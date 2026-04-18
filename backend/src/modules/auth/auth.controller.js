import authService from './auth.service.js';
import { loginSchema } from './auth.validation.js';

class AuthController {
  /**
   * POST /api/v1/auth/login
   * Handles user login and token generation
   */
  async login(req, res, next) {
    try {
      // 1. Validate request body
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      // 2. Call service layer — pass IP for audit logging
      const { email, password } = value;
      const result = await authService.loginUser(email, password, req.ip);

      // 3. Return formatted success response
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      // Safely handle business logic errors specifically
      if (error.statusCode === 401) {
         return res.status(401).json({
           success: false,
           message: error.message
         });
      }
      // Pass other unhandled errors to the global error handler
      next(error);
    }
  }

  /**
   * GET /api/v1/auth/me
   * Returns current user info based on token
   */
  async getMe(req, res, next) {
    try {
      // User ID extracted by authMiddleware
      const userId = req.user.user_id;

      const user = await authService.getCurrentUser(userId);

      res.status(200).json({
        success: true,
        message: 'User profile retrieved successfully',
        data: { user }
      });
    } catch (error) {
      if (error.statusCode === 404) {
         return res.status(404).json({
           success: false,
           message: error.message
         });
      }
      next(error);
    }
  }

  /**
   * POST /api/v1/auth/logout
   * Handles user logout (client clears token, we audit)
   */
  async logout(req, res, next) {
    try {
      const userId = req.user.user_id;

      await authService.logoutUser(userId, req.ip);

      res.status(200).json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
