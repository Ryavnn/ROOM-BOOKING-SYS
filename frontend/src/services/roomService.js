import { apiClient } from './apiClient';

/**
 * roomService.js
 * Handles all room-related API interactions.
 */

export const roomService = {
  /**
   * Fetch all rooms in the system.
   */
  async getAllRooms() {
    const response = await apiClient.get('/rooms');
    // Result: { success: true, data: [...] }
    return response;
  },

  /**
   * Fetch rooms available for a specific time range.
   */
  async getAvailableRooms(startTime, endTime) {
    const params = new URLSearchParams({ startTime, endTime });
    const response = await apiClient.get(`/rooms/available?${params.toString()}`);
    return response;
  },

  /**
   * Fetch details for a single room.
   */
  async getRoomById(id) {
    const response = await apiClient.get(`/rooms/${id}`);
    return response;
  },

  /**
   * Admin: Create a new room.
   */
  async createRoom(roomData) {
    const response = await apiClient.post('/rooms', roomData);
    return response;
  },

  /**
   * Admin: Update an existing room.
   */
  async updateRoom(id, roomData) {
    const response = await apiClient.put(`/rooms/${id}`, roomData);
    return response;
  },

  /**
   * Admin: Delete a room.
   */
  async deleteRoom(id) {
    const response = await apiClient.delete(`/rooms/${id}`);
    return response;
  }
};
