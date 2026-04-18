import Joi from 'joi';

export const createUserSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Name cannot be empty',
    'any.required': 'Name is required'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Valid email is required',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required'
  }),
  role: Joi.string().valid('admin', 'staff', 'user').required().messages({
    'any.only': 'Role must be one of: [admin, staff, user]',
    'any.required': 'Role is required'
  })
});

export const updateUserSchema = Joi.object({
  name: Joi.string().messages({
    'string.empty': 'Name cannot be empty'
  }),
  email: Joi.string().email().messages({
    'string.email': 'Valid email format required'
  }),
  password: Joi.string().min(6).messages({
    'string.min': 'Password must be at least 6 characters'
  }),
  role: Joi.string().valid('admin', 'staff', 'user').messages({
    'any.only': 'Role must be one of: [admin, staff, user]'
  })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});
