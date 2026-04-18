import { apiClient } from './apiClient';

/**
 * authService.js
 * Specific functions for authentication-related endpoints.
 */

export const authService = {
  /**
   * Login a user and receive its token and profile.
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    const response = await apiClient.post('/auth/login', { email, password });
    // result = { success: true, message: '...', data: { token, user } }
    return response.data;
  },

  /**
   * Logout the current user and clear its profile.
   */
  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      console.warn('Logout request failed, cleaning local state anyway.');
    }
  },

  /**
   * Retrieve the current user profile based on the stored token.
   * Used for session persistence on refresh.
   */
  async getMe() {
    const response = await apiClient.get('/auth/me');
    // result = { success: true, message: '...', data: { user } }
    return response.data.user;
  }
};
