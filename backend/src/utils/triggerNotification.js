/**
 * triggerNotification — Live Integration
 *
 * Replaces the previous console-log stub.
 * Delegates to notificationService.createNotification() for persistent DB storage.
 *
 * Using a lazy import pattern to avoid circular dependency issues at module load time.
 *
 * @param {number}      userId
 * @param {number|null} bookingId
 * @param {string}      type    - booking_created | booking_approved | booking_rejected | booking_cancelled
 * @param {string}      message
 */
const triggerNotification = async (userId, bookingId, type, message) => {
  try {
    // Lazy import prevents circular dependency: notification → booking → notification
    const { default: notificationService } = await import(
      '../modules/notifications/notification.service.js'
    );
    await notificationService.createNotification(userId, bookingId, type, message);
  } catch (error) {
    // Notification failures are non-fatal — log and continue
    console.error('[NOTIFICATION ERROR]', error.message);
  }
};

export default triggerNotification;
