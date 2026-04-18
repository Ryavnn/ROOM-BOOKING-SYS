import { apiClient } from './apiClient';

/**
 * approvalService.js
 * Handles admin-specific booking lifecycle operations.
 */

export const approvalService = {
  /**
   * Approve a pending booking.
   */
  async approveBooking(id) {
    const response = await apiClient.put(`/bookings/${id}/approve`);
    return response;
  },

  /**
   * Reject a pending booking.
   */
  async rejectBooking(id) {
    const response = await apiClient.put(`/bookings/${id}/reject`);
    return response;
  }
};
