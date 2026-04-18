import { apiClient } from './apiClient';

/**
 * userService.js
 * Handles all user-related API interactions.
 */

export const userService = {
  /**
   * Fetch current user profile.
   */
  async getMe() {
    const response = await apiClient.get('/users/me');
    return response;
  },

  /**
   * Fetch all users in the system (Admin only).
   */
  async getAllUsers() {
    const response = await apiClient.get('/users');
    return response;
  },

  /**
   * Fetch details for a specific user.
   */
  async getUserById(id) {
    const response = await apiClient.get(`/users/${id}`);
    return response;
  },

  /**
   * Admin: Create a new user.
   */
  async createUser(userData) {
    const response = await apiClient.post('/users', userData);
    return response;
  },

  /**
   * Admin/Self: Update user profile.
   */
  async updateUser(id, userData) {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response;
  },

  /**
   * Admin: Delete a user.
   */
  async deleteUser(id) {
    const response = await apiClient.delete(`/users/${id}`);
    return response;
  }
};
