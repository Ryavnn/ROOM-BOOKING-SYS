import approvalService from './approval.service.js';

class ApprovalController {

  /**
   * PUT /api/v1/bookings/:id/approve
   * Admin only — enforced at the route level via roleMiddleware
   */
  async approveBooking(req, res, next) {
    try {
      const { id } = req.params;
      const { admin_notes } = req.body;

      const booking = await approvalService.approveBooking(id, admin_notes, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Booking approved successfully',
        data: { booking }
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

  /**
   * PUT /api/v1/bookings/:id/reject
   * Admin only — enforced at the route level via roleMiddleware
   */
  async rejectBooking(req, res, next) {
    try {
      const { id } = req.params;
      const { admin_notes } = req.body;

      const booking = await approvalService.rejectBooking(id, admin_notes, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Booking rejected successfully',
        data: { booking }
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

export default new ApprovalController();
