import express from 'express';
import cors from 'cors';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import roomRoutes from './modules/rooms/room.routes.js';
import bookingRoutes from './modules/bookings/booking.routes.js';
import approvalRoutes from './modules/approvals/approval.routes.js';
import calendarRoutes from './modules/calendar/calendar.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import auditRoutes from './modules/audit_logs/audit.routes.js';
import accommodationRoutes from './modules/accommodation/accommodation.routes.js';


const app = express();

/**
 * Global Middleware
 */
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

/**
 * Routes
 */

// Health Check Route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV
  });
});

// Authentication Routes
app.use('/api/v1/auth', authRoutes);

// User Routes
app.use('/api/v1/users', userRoutes);

// Room Routes
app.use('/api/v1/rooms', roomRoutes);

// Booking Routes
app.use('/api/v1/bookings', bookingRoutes);

// Approval Routes (admin-only; mounted under /bookings to resolve /:id/approve and /:id/reject)
app.use('/api/v1/bookings', approvalRoutes);

// Calendar Routes
app.use('/api/v1/calendar', calendarRoutes);

// Notification Routes
app.use('/api/v1/notifications', notificationRoutes);

// Reports & Analytics Routes (admin only)
app.use('/api/v1/reports', reportsRoutes);

// Audit Log Routes (admin only)
app.use('/api/v1/audit_logs', auditRoutes);

// Accommodation (Hospitality) Routes
app.use('/api/v1/accommodation', accommodationRoutes);


// 404 Route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.originalUrl}`
  });
});

/**
 * Error Handling Middleware
 * Must be defined last to catch all errors
 */
app.use(errorHandler);

export default app;
