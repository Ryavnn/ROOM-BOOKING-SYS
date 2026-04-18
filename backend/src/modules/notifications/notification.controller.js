import notificationService from './notification.service.js';

class NotificationController {

  /**
   * GET /api/v1/notifications
   * Returns notifications for the currently authenticated user
   */
  async getNotifications(req, res, next) {
    try {
      const result = await notificationService.getUserNotifications(req.user.user_id);

      res.status(200).json({
        success: true,
        message: 'Notifications fetched successfully',
        data: result  // { notifications: [...], unread_count: N }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/notifications/read-all
   * Marks ALL unread notifications as read for the current user.
   * MUST be declared before /:id/read in the router.
   */
  async markAllAsRead(req, res, next) {
    try {
      const result = await notificationService.markAllAsRead(req.user.user_id);

      res.status(200).json({
        success: true,
        message: `${result.updated} notification(s) marked as read`,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/notifications/:id/read
   * Marks a single notification as read.
   */
  async markAsRead(req, res, next) {
    try {
      await notificationService.markAsRead(req.params.id, req.user.user_id);

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: null
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }
}

export default new NotificationController();
