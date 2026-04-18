/**
 * Accommodation Validation Schemas
 * Lightweight validators matching the pattern used in existing modules.
 */

export const validateCreateRoom = (data) => {
  const errors = [];
  if (!data.room_number || String(data.room_number).trim() === '') {
    errors.push('room_number is required');
  }
  if (!data.room_type) {
    errors.push('room_type is required');
  }
  const validTypes = ['single', 'double', 'suite', 'deluxe', 'family'];
  if (data.room_type && !validTypes.includes(data.room_type)) {
    errors.push(`room_type must be one of: ${validTypes.join(', ')}`);
  }
  if (data.price_per_night === undefined || data.price_per_night === null) {
    errors.push('price_per_night is required');
  }
  if (data.price_per_night !== undefined && (isNaN(data.price_per_night) || data.price_per_night < 0)) {
    errors.push('price_per_night must be a non-negative number');
  }
  if (data.capacity !== undefined && (isNaN(data.capacity) || data.capacity < 1)) {
    errors.push('capacity must be a positive integer');
  }
  return errors;
};

export const validateCheckIn = (data) => {
  const errors = [];
  if (!data.guest_name || String(data.guest_name).trim() === '') {
    errors.push('guest_name is required');
  }
  if (!data.guest_email || String(data.guest_email).trim() === '') {
    errors.push('guest_email is required');
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.guest_email && !emailRegex.test(data.guest_email)) {
    errors.push('guest_email must be a valid email address');
  }
  if (!data.room_id) {
    errors.push('room_id is required');
  }
  if (!data.check_in_date) {
    errors.push('check_in_date is required');
  }
  if (!data.check_out_date) {
    errors.push('check_out_date is required');
  }
  if (data.check_in_date && data.check_out_date) {
    if (new Date(data.check_out_date) <= new Date(data.check_in_date)) {
      errors.push('check_out_date must be after check_in_date');
    }
  }
  return errors;
};

export const validateAmenityBooking = (data) => {
  const errors = [];
  if (!data.amenity_id) {
    errors.push('amenity_id is required');
  }
  if (data.quantity !== undefined && (isNaN(data.quantity) || data.quantity < 1)) {
    errors.push('quantity must be a positive integer');
  }
  return errors;
};

export const validateCreateAmenity = (data) => {
  const errors = [];
  if (!data.name || String(data.name).trim() === '') {
    errors.push('name is required');
  }
  if (data.price === undefined || data.price === null) {
    errors.push('price is required');
  }
  if (data.price !== undefined && (isNaN(data.price) || data.price < 0)) {
    errors.push('price must be a non-negative number');
  }
  return errors;
};
