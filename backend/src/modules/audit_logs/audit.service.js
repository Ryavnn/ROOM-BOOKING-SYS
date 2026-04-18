import auditRepository from './audit.repository.js';

class AuditService {

  _throw(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }

  // ─────────────────────────────────────────────────────────────
  // INTERNAL API — Called by all other modules via logAuditEvent
  // ─────────────────────────────────────────────────────────────

  /**
   * Create an audit log entry.
   * Errors are silenced — audit failures must NEVER crash the calling operation.
   *
   * @param {Object} params
   * @param {number|null} params.user_id
   * @param {string}      params.action        - e.g. booking_created
   * @param {string|null} params.entity_type   - booking | room | user
   * @param {number|null} params.entity_id
   * @param {Object|null} params.metadata      - arbitrary JSON context
   * @param {string|null} params.ip_address
   */
  async createAuditLog({ user_id, action, entity_type, entity_id, metadata, ip_address }) {
    try {
      await auditRepository.create({
        user_id,
        action,
        entity_type,
        entity_id,
        metadata: metadata || {},
        ip_address
      });
    } catch (error) {
      console.error('[AUDIT ERROR] Failed to write audit log:', error.message, { action, entity_type, entity_id });
    }
  }

  // ─────────────────────────────────────────────────────────────
  // ADMIN-FACING API
  // ─────────────────────────────────────────────────────────────

  async getAuditLogs(filters = {}) {
    const { user_id, action, start_date, end_date, page = 1, limit = 50 } = filters;

    if (start_date && isNaN(new Date(start_date).getTime())) {
      this._throw('start_date is not a valid date', 400);
    }
    if (end_date && isNaN(new Date(end_date).getTime())) {
      this._throw('end_date is not a valid date', 400);
    }

    const parsedLimit  = Math.min(parseInt(limit) || 50, 200); // cap at 200
    const parsedOffset = (Math.max(parseInt(page) || 1, 1) - 1) * parsedLimit;

    const [logs, total] = await Promise.all([
      auditRepository.findAll({ user_id, action, start_date, end_date, limit: parsedLimit, offset: parsedOffset }),
      auditRepository.countAll({ user_id, action, start_date, end_date })
    ]);

    return {
      logs,
      pagination: {
        total,
        page:        parseInt(page),
        limit:       parsedLimit,
        total_pages: Math.ceil(total / parsedLimit)
      }
    };
  }

  async getEntityHistory(entity_type, entity_id) {
    if (!['booking', 'room', 'user'].includes(entity_type)) {
      this._throw('entity_type must be one of: booking, room, user', 400);
    }
    if (!entity_id || isNaN(parseInt(entity_id))) {
      this._throw('entity_id must be a valid integer', 400);
    }

    const logs = await auditRepository.findByEntity(entity_type, entity_id);

    return {
      entity_type,
      entity_id:  parseInt(entity_id),
      history:    logs,
      count:      logs.length
    };
  }

  /**
   * CSV Export placeholder — wire to fast-csv/papaparse when needed.
   */
  exportAuditLogsToCSV(logs) {
    // TODO: Implement CSV Export
    console.log(`[CSV EXPORT STUB] Exporting ${logs.length} audit log records`);
  }
}

export default new AuditService();
