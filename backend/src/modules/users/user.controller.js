import userService from './user.service.js';
import { createUserSchema, updateUserSchema } from './user.validation.js';

class UserController {
  /**
   * Handlers wrap the service logic and manage HTTP boundaries.
   * Business logic belongs exclusively in the service layer.
   */

  async getAllUsers(req, res, next) {
    try {
      const users = await userService.getAllUsers();
      res.status(200).json({
        success: true,
        message: 'Users fetched successfully',
        data: { users }
      });
    } catch (error) {
      next(error);
    }
  }

  async getUser(req, res, next) {
    try {
      const targetId = req.params.id;
      const requestingUser = req.user; // attached by authMiddleware

      const user = await userService.getUserById(targetId, requestingUser);

      res.status(200).json({
        success: true,
        message: 'User fetched successfully',
        data: { user }
      });
    } catch (error) {
       // Graceful degradation for custom business errors
       if (error.statusCode) {
         return res.status(error.statusCode).json({
           success: false,
           message: error.message
         });
       }
       next(error);
    }
  }

  async getMe(req, res, next) {
    try {
      // Simplified redirect to getUserById logic
      const targetId = req.user.user_id;
      const requestingUser = req.user;

      const user = await userService.getUserById(targetId, requestingUser);

      res.status(200).json({
        success: true,
        message: 'Current user fetched successfully',
        data: { user }
      });
    } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  async createUser(req, res, next) {
    try {
      // 1. Validate payload
      const { error, value } = createUserSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      // 2. Call service layer
      const requestingUser = req.user;
      const user = await userService.createUser(value, requestingUser, req.ip);

      // 3. Output
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user }
      });
    } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const { error, value } = updateUserSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const targetId = req.params.id;
      const requestingUser = req.user;

      const user = await userService.updateUser(targetId, value, requestingUser, req.ip);

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: { user }
      });
    } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  async deleteUser(req, res, next) {
    try {
      const targetId = req.params.id;
      const requestingUser = req.user;
      await userService.deleteUser(targetId, requestingUser, req.ip);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
        data: null
      });
    } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
}

export default new UserController();
