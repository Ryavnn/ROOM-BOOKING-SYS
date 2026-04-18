import jwt from 'jsonwebtoken';
import config from '../config/index.js';

/**
 * Authentication Middleware
 * Validates JWT in the Authorization header.
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    // Added a mock token bypass as requested for early development
    if (token === 'mock-token') {
       req.user = { user_id: 1, role: 'admin' };
       return next();
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Attach decoded user payload to request
    req.user = decoded; 
    
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired token'
    });
  }
};

export default authMiddleware;
