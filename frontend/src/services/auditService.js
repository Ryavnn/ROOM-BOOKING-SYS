import { apiClient } from './apiClient';

/**
 * auditService.js
 * Handles system audit log retrieval.
 */

export const auditService = {
  /**
   * Fetch paginated audit logs with optional filters.
   * @param {Object} filters - { actor_id, entity_type, action, startDate, endDate }
   */
  async getLogs(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    const response = await apiClient.get(`/audit_logs?${query}`);
    return response;
  },

  /**
   * Fetch specific history for an entity.
   */
  async getEntityHistory(entityType, entityId) {
    const response = await apiClient.get(`/audit_logs/entity/${entityType}/${entityId}`);
    return response;
  }
};
