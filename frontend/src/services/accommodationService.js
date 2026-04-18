import { apiClient } from './apiClient';

/**
 * accommodationService.js
 * All API calls for the accommodation/hospitality module.
 */
export const accommodationService = {

  // ─────────────────────────────────────────────
  // ACCOMMODATION ROOMS
  // ─────────────────────────────────────────────

  getRooms(filters = {}) {
    return apiClient.get('/accommodation/rooms', { params: filters });
  },

  getRoomById(id) {
    return apiClient.get(`/accommodation/rooms/${id}`);
  },

  createRoom(data) {
    return apiClient.post('/accommodation/rooms', data);
  },

  updateRoom(id, data) {
    return apiClient.put(`/accommodation/rooms/${id}`, data);
  },

  deleteRoom(id) {
    return apiClient.delete(`/accommodation/rooms/${id}`);
  },

  // ─────────────────────────────────────────────
  // AMENITIES
  // ─────────────────────────────────────────────

  getAmenities() {
    return apiClient.get('/accommodation/amenities');
  },

  createAmenity(data) {
    return apiClient.post('/accommodation/amenities', data);
  },

  // ─────────────────────────────────────────────
  // STAYS
  // ─────────────────────────────────────────────

  checkIn(data) {
    return apiClient.post('/accommodation/checkin', data);
  },

  getStays(filters = {}) {
    return apiClient.get('/accommodation/stays', { params: filters });
  },

  getStayById(id) {
    return apiClient.get(`/accommodation/stays/${id}`);
  },

  checkOut(stayId) {
    return apiClient.post(`/accommodation/stays/${stayId}/checkout`);
  },

  // ─────────────────────────────────────────────
  // BILL
  // ─────────────────────────────────────────────

  getBill(stayId) {
    return apiClient.get(`/accommodation/stays/${stayId}/bill`);
  },

  // ─────────────────────────────────────────────
  // AMENITY BOOKINGS (Guest self-serve)
  // ─────────────────────────────────────────────

  bookAmenity(data) {
    return apiClient.post('/accommodation/amenity-bookings', data);
  },

  getMyAmenityBookings() {
    return apiClient.get('/accommodation/amenity-bookings');
  },

  // Admin Amenity Management
  getAllAmenityBookings() {
    return apiClient.get('/accommodation/amenity-bookings/all');
  },

  updateAmenityBookingStatus(id, status) {
    return apiClient.put(`/accommodation/amenity-bookings/${id}/status`, { status });
  }
};
