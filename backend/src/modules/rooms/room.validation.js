import Joi from 'joi';

/**
 * Schema for creating a new room (all required fields)
 */
export const createRoomSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'string.empty': 'Room name cannot be empty',
    'any.required': 'Room name is required'
  }),
  capacity: Joi.number().integer().min(1).required().messages({
    'number.base': 'Capacity must be a number',
    'number.integer': 'Capacity must be a whole number',
    'number.min': 'Capacity must be greater than 0',
    'any.required': 'Capacity is required'
  }),
  type: Joi.string().trim().required().messages({
    'string.empty': 'Room type cannot be empty',
    'any.required': 'Room type is required'
  }),
  // Equipment is optional — accepts array of strings
  equipment: Joi.array().items(Joi.string()).default([]).messages({
    'array.base': 'Equipment must be an array of strings'
  }),
  // Status defaults to "available" on creation
  status: Joi.string()
    .valid('available', 'maintenance')
    .default('available')
    .messages({
      // "booked" is intentionally excluded — it is system-controlled by the Booking module
      'any.only': 'Status must be one of: [available, maintenance]'
    })
});

/**
 * Schema for updating a room (all fields optional, but at least one required)
 */
export const updateRoomSchema = Joi.object({
  name: Joi.string().trim().messages({
    'string.empty': 'Room name cannot be empty'
  }),
  capacity: Joi.number().integer().min(1).messages({
    'number.min': 'Capacity must be greater than 0'
  }),
  type: Joi.string().trim(),
  equipment: Joi.array().items(Joi.string()).messages({
    'array.base': 'Equipment must be an array of strings'
  }),
  // Admins CAN set maintenance status manually, booked is still system-only
  status: Joi.string().valid('available', 'maintenance').messages({
    'any.only': 'Status must be one of: [available, maintenance]'
  })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

/**
 * Schema for the availability query params
 */
export const availabilityQuerySchema = Joi.object({
  date: Joi.string().isoDate().messages({
    'string.isoDate': 'Date must be in valid ISO format (YYYY-MM-DD)'
  }),
  start_time: Joi.string(),
  end_time: Joi.string(),
  capacity: Joi.number().integer().min(1).messages({
    'number.min': 'Capacity filter must be greater than 0'
  })
});
