import notificationRepository from './notification.repository.js';

class NotificationService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  /**
   * Email notification stub.
   * Replace with a real transporter (Nodemailer / SendGrid) when ready.
   *
   * @param {Object} user    - { id, name, email }
   * @param {string} message - Notification message body
   */
  sendEmailNotification(user, message) {
    // TODO: Implement Email Module
    // Integration point: sendgrid.send({ to: user.email, subject: '...', text: message })
    console.log(`[EMAIL STUB] → To: ${user?.email || 'unknown'} | Message: ${message}`);
  }

  // ─────────────────────────────────────────────────────────────
  // INTERNAL API — Called by other modules (Booking, Approval)
  // ─────────────────────────────────────────────────────────────

  /**
   * Create a notification record.
   * This is the primary integration point for all other modules.
   *
   * @param {number}      user_id
   * @param {number|null} booking_id
   * @param {string}      type    - booking_created | booking_approved | booking_rejected | booking_cancelled
   * @param {string}      message
   */
  async createNotification(user_id, booking_id, type, message) {
    try {
      await notificationRepository.create({
        user_id,
        booking_id,
        type,
        message
      });

      // Fire email stub (non-blocking — errors here don't break the main flow)
      this.sendEmailNotification({ id: user_id }, message);
    } catch (error) {
      // Notification failures must NEVER crash the calling module
      console.error(`[NOTIFICATION ERROR] Failed to create notification for user ${user_id}:`, error.message);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // USER-FACING API
  // ─────────────────────────────────────────────────────────────

  async getUserNotifications(userId) {
    const notifications = await notificationRepository.findByUserId(userId);
    const unreadCount   = await notificationRepository.countUnread(userId);

    return { notifications, unread_count: unreadCount };
  }

  async markAsRead(notificationId, requestingUserId) {
    // Verify ownership: users can only mark their own notifications as read
    const notification = await notificationRepository.findById(notificationId);
    if (!notification) {
      this._throw('Notification not found', 404);
    }
    if (notification.user_id !== requestingUserId) {
      this._throw('Forbidden: You can only manage your own notifications', 403);
    }

    await notificationRepository.markAsRead(notificationId);
    return true;
  }

  async markAllAsRead(userId) {
    const updatedCount = await notificationRepository.markAllAsRead(userId);
    return { updated: updatedCount };
  }
}

export default new NotificationService();
