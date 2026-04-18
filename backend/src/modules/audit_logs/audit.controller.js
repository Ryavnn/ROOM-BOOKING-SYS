import auditService from './audit.service.js';

class AuditController {

  /**
   * GET /api/v1/audit-logs
   * Optional: ?user_id=&action=&start_date=&end_date=&page=1&limit=50
   */
  async getAuditLogs(req, res, next) {
    try {
      const { user_id, action, start_date, end_date, page, limit } = req.query;
      const result = await auditService.getAuditLogs({
        user_id, action, start_date, end_date, page, limit
      });

      res.status(200).json({
        success: true,
        message: 'Audit logs fetched successfully',
        data: result
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/audit-logs/entity/:entity_type/:entity_id
   * Returns complete audit trail for a single entity
   */
  async getEntityHistory(req, res, next) {
    try {
      const { entity_type, entity_id } = req.params;
      const result = await auditService.getEntityHistory(entity_type, entity_id);

      res.status(200).json({
        success: true,
        message: `Audit history for ${entity_type} #${entity_id}`,
        data: result
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
}

export default new AuditController();
