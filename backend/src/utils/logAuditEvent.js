/**
 * logAuditEvent — Fire-and-forget audit utility
 * ─────────────────────────────────────────────────────────────────
 * Uses lazy dynamic import to avoid circular dependency issues at
 * module load time (same pattern as triggerNotification).
 *
 * Design rules:
 *  - NEVER awaited in the calling module (true fire-and-forget)
 *  - Errors are silenced — audit failures MUST NOT crash operations
 *  - ip_address is optional; omit when not available (internal calls)
 *
 * @param {Object} params
 * @param {number|null} params.userId
 * @param {string}      params.action       - e.g. 'booking_created'
 * @param {string|null} params.entityType   - 'booking' | 'room' | 'user'
 * @param {number|null} params.entityId
 * @param {Object|null} params.metadata     - contextual JSON data
 * @param {string|null} params.ipAddress
 */
const logAuditEvent = ({ userId, action, entityType, entityId, metadata, ipAddress }) => {
  // Intentionally NOT awaited — fire and forget
  (async () => {
    try {
      const { default: auditService } = await import(
        '../modules/audit_logs/audit.service.js'
      );
      await auditService.createAuditLog({
        user_id:     userId     || null,
        action,
        entity_type: entityType || null,
        entity_id:   entityId   || null,
        metadata:    metadata   || {},
        ip_address:  ipAddress  || null
      });
    } catch (error) {
      console.error('[AUDIT LOG ERROR]', error.message);
    }
  })();
};

export default logAuditEvent;
