import dotenv from 'dotenv';

// Initialize dotenv
dotenv.config();

/**
 * Centralized configuration object
 * Provides a single point of access for all environment variables
 */
const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'room_booking_db',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  }
};

export default config;
