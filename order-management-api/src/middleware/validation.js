/**
 * Input Validation Middleware
 * 
 * Key Concepts:
 * - Data validation to prevent SQL injection and XSS
 * - Request sanitization
 * - Schema validation with Joi
 */

const Joi = require('joi');

/**
 * Generic validation middleware factory
 * Usage: router.post('/orders', validate(orderSchema), controller)
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors, not just first one
      stripUnknown: true, // Remove unknown properties
      presence: 'required'
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Validation failed',
        details: errorDetails
      });
    }

    // Replace request body with validated data
    req.body = value;
    next();
  };
};

/**
 * Validation schemas for different endpoints
 */

const authSchemas = {
  register: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .required()
      .messages({
        'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character',
        'string.min': 'Password must be at least 8 characters'
      }),
    first_name: Joi.string().max(100).optional(),
    last_name: Joi.string().max(100).optional(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).max(20).optional()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
};

const orderSchemas = {
  create: Joi.object({
    total_amount: Joi.number()
      .positive()
      .precision(2)
      .required()
      .messages({
        'number.positive': 'Total amount must be greater than 0'
      }),
    shipping_address: Joi.string().min(5).max(255).required(),
    shipping_city: Joi.string().min(2).max(100).required(),
    shipping_state: Joi.string().max(100).optional(),
    shipping_zip: Joi.string().pattern(/^[0-9a-zA-Z\-\s]{3,20}$/).required(),
    shipping_country: Joi.string().min(2).max(100).required(),
    payment_method: Joi.string()
      .valid('credit_card', 'debit_card', 'paypal', 'bank_transfer')
      .required(),
    notes: Joi.string().max(1000).optional(),
    items: Joi.array()
      .items(
        Joi.object({
          product_name: Joi.string().min(2).max(255).required(),
          product_sku: Joi.string().max(100).optional(),
          quantity: Joi.number().integer().positive().required(),
          unit_price: Joi.number().positive().precision(2).required()
        })
      )
      .min(1)
      .required()
  }),

  update: Joi.object({
    status: Joi.string()
      .valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
      .optional(),
    total_amount: Joi.number().positive().precision(2).optional(),
    shipping_address: Joi.string().min(5).max(255).optional(),
    shipping_city: Joi.string().min(2).max(100).optional(),
    shipping_state: Joi.string().max(100).optional(),
    shipping_zip: Joi.string().max(20).optional(),
    notes: Joi.string().max(1000).optional()
  }),

  updateStatus: Joi.object({
    status: Joi.string()
      .valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
      .required()
  })
};

module.exports = {
  validate,
  authSchemas,
  orderSchemas
};
