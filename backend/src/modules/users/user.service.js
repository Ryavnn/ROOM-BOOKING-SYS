import bcrypt from 'bcryptjs';
import userRepository from './user.repository.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

class UserService {
  
  /**
   * Internal helper to strip password hash from user object
   */
  _sanitizeUser(user) {
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async getAllUsers() {
    // Repository method already excludes passwords for find all
    const users = await userRepository.findAll();
    return users;
  }

  async getUserById(targetId, requestingUser) {
    // RBAC logic: normal user can ONLY fetch themselves
    if (requestingUser.role !== 'admin' && parseInt(targetId) !== parseInt(requestingUser.user_id)) {
      const error = new Error('Forbidden: You can only view your own profile');
      error.statusCode = 403;
      throw error;
    }

    const user = await userRepository.findById(targetId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return this._sanitizeUser(user);
  }

  async createUser(userData, requestingUser, ipAddress = null) {
    // 1. Check if email is unique
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      const error = new Error('Email is already registered');
      error.statusCode = 409; // Conflict
      throw error;
    }

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const newUserData = {
      ...userData,
      password: hashedPassword
    };

    // 3. Save to DB
    const newUserId = await userRepository.create(newUserData);
    
    // 4. Audit Log
    logAuditEvent({
      userId:     requestingUser.user_id,
      action:     'user_created',
      entityType: 'user',
      entityId:   newUserId,
      metadata:   { role: userData.role, email: userData.email },
      ipAddress
    });

    // 5. Return sanitized newly created user
    return {
      id: newUserId,
      name: userData.name,
      email: userData.email,
      role: userData.role
    };
  }

  async updateUser(targetId, updateData, requestingUser, ipAddress = null) {
    // 1. Verify existence
    const user = await userRepository.findById(targetId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // 2. Access Control Validation
    if (requestingUser.role !== 'admin') {
      if (parseInt(targetId) !== parseInt(requestingUser.user_id)) {
        const error = new Error('Forbidden: You can only update your own profile');
        error.statusCode = 403;
        throw error;
      }
      
      // Prevent privilege escalation: user cannot change own role
      if (updateData.role && updateData.role !== user.role) {
         const error = new Error('Forbidden: You cannot modify your own role');
         error.statusCode = 403;
         throw error;
      }
    }

    // 3. Business logic checks
    if (updateData.email && updateData.email !== user.email) {
      const existingEmail = await userRepository.findByEmail(updateData.email);
      if (existingEmail) {
        const error = new Error('Email is already registered');
        error.statusCode = 409;
        throw error;
      }
    }

    // 4. Password hashing if updating password
    let finalUpdateData = { ...updateData };
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      finalUpdateData.password = await bcrypt.hash(updateData.password, salt);
    }

    // 5. Track previous values for audit logging
    const changedFields = Object.keys(updateData);
    const previousValues = {};
    changedFields.forEach(field => {
      previousValues[field] = user[field];
    });

    // 6. Apply changes to DB
    await userRepository.update(targetId, finalUpdateData);

    // 7. Audit Log
    logAuditEvent({
      userId:     requestingUser.user_id,
      action:     'user_updated',
      entityType: 'user',
      entityId:   targetId,
      metadata:   { changedFields, previousValues },
      ipAddress
    });

    // Return the updated state
    const updatedUser = await userRepository.findById(targetId);
    return this._sanitizeUser(updatedUser);
  }

  async deleteUser(targetId, requestingUser, ipAddress = null) {
    const user = await userRepository.findById(targetId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    
    await userRepository.delete(targetId);

    // Audit Log
    logAuditEvent({
      userId:     requestingUser.user_id,
      action:     'user_deleted',
      entityType: 'user',
      entityId:   targetId,
      metadata:   { reason: 'Admin deletion', email: user.email },
      ipAddress
    });

    return true;
  }
}

export default new UserService();
