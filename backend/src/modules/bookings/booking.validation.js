import Joi from 'joi';

/**
 * Schema for creating a new booking
 */
export const createBookingSchema = Joi.object({
  room_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Room ID must be a number',
    'number.positive': 'Room ID must be a positive integer',
    'any.required': 'Room ID is required'
  }),
  start_datetime: Joi.string().isoDate().required().messages({
    'string.isoDate': 'Start datetime must be a valid ISO 8601 date (e.g. 2026-04-05T10:00:00)',
    'any.required': 'Start datetime is required'
  }),
  end_datetime: Joi.string().isoDate().required().messages({
    'string.isoDate': 'End datetime must be a valid ISO 8601 date (e.g. 2026-04-05T12:00:00)',
    'any.required': 'End datetime is required'
  }),
  purpose: Joi.string().trim().max(500).optional().allow('').messages({
    'string.max': 'Purpose cannot exceed 500 characters'
  }),
  attendees: Joi.number().integer().min(1).required().messages({
    'number.base': 'Attendees must be a number',
    'number.min': 'Attendees must be at least 1',
    'any.required': 'Number of attendees is required'
  })
});

/**
 * Schema for filtering bookings with query params
 */
export const bookingFilterSchema = Joi.object({
  status: Joi.string().valid('pending', 'approved', 'rejected', 'cancelled').messages({
    'any.only': 'Status must be one of: [pending, approved, rejected, cancelled]'
  }),
  room_id: Joi.number().integer().positive(),
  // all: if true, bypass user-specific filtering (used for public calendar)
  all: Joi.boolean().optional(),
  // date filter: matches bookings that overlap with the given date (YYYY-MM-DD)
  date: Joi.string().isoDate().messages({
    'string.isoDate': 'Date must be in valid ISO format (YYYY-MM-DD)'
  })
});
