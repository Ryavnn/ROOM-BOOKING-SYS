import { apiClient } from './apiClient';

/**
 * bookingService.js
 * Handles all booking-related API interactions.
 */

export const bookingService = {
  /**
   * Create a new booking request.
   * @param {Object} bookingData - { roomId, startTime, endTime, title, description }
   */
  async createBooking(bookingData) {
    const response = await apiClient.post('/bookings', bookingData);
    // Expected: { success: true, message: '...', data: { id, status, ... } }
    return response;
  },

  /**
   * Fetch bookings. 
   * @param {Object} params - Dynamic query parameters (e.g. { all: true, status: 'approved' })
   */
  async getBookings(params = {}) {
    const response = await apiClient.get('/bookings', { params });
    return response;
  },

  /**
   * Get details for a specific booking.
   */
  async getBookingById(id) {
    const response = await apiClient.get(`/bookings/${id}`);
    return response;
  },

  /**
   * Cancel a booking (soft delete).
   */
  async cancelBooking(id) {
    const response = await apiClient.delete(`/bookings/${id}`);
    return response;
  }
};
