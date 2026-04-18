import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authRepository from './auth.repository.js';
import config from '../../config/index.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

class AuthService {
  /**
   * Authenticate a user and generate a JWT
   * @param {string} email
   * @param {string} password
   * @param {string|null} ipAddress - from req.ip in the controller
   * @returns {Promise<{token: string, user: Object}>}
   */
  async loginUser(email, password, ipAddress = null) {
    // 1. Fetch user by email from DB
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401; // Unauthorized
      throw error;
    }

    // 2. Compare password using bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    // 3. Generate JWT
    const token = jwt.sign(
      { user_id: user.id, role: user.role },
      config.jwt.secret,
      { expiresIn: '30m' } // Expiry set to 30 minutes as requested
    );

    // 4. Return user object safely without the password hash
    const { password: _, ...safeUserObject } = user;

    // 5. Audit log — fire and forget
    logAuditEvent({
      userId:     user.id,
      action:     'user_login',
      entityType: 'user',
      entityId:   user.id,
      metadata:   { email: user.email, role: user.role },
      ipAddress
    });

    return {
      token,
      user: safeUserObject
    };
  }

  /**
   * Get user data for the /me endpoint
   * @param {number} userId
   * @returns {Promise<Object>}
   */
  async getCurrentUser(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  /**
   * Logout user and record audit log
   * @param {number} userId 
   * @param {string|null} ipAddress 
   */
  async logoutUser(userId, ipAddress = null) {
    // 1. Audit log — fire and forget
    logAuditEvent({
      userId:     userId,
      action:     'user_logout',
      entityType: 'user',
      entityId:   userId,
      metadata:   { reason: 'manual logout' },
      ipAddress
    });

    return true;
  }
}

export default new AuthService();
