const { validationResult, body } = require('express-validator');

/**
 * Common validation reporter middleware.
 * Formats validation errors and returns 400 Bad Request if any errors exist.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg
      }))
    });
  }
  return next();
};

/**
 * Validation rules for user registration.
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  validate
];

/**
 * Validation rules for user login.
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

/**
 * Validation rules for country creation / update.
 */
const countryValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('capital')
    .trim()
    .notEmpty()
    .withMessage('Capital is required'),
  body('region')
    .trim()
    .notEmpty()
    .withMessage('Region is required'),
  body('population')
    .notEmpty()
    .withMessage('Population is required')
    .isFloat({ gt: 0 })
    .withMessage('Population must be a positive number'),
  body('area')
    .notEmpty()
    .withMessage('Area is required')
    .isFloat({ gt: 0 })
    .withMessage('Area must be a positive number'),
  body('subRegion')
    .optional()
    .trim(),
  body('currency')
    .optional()
    .trim(),
  body('language')
    .optional()
    .trim(),
  body('flag')
    .optional()
    .trim(),
  validate
];

module.exports = {
  registerValidation,
  loginValidation,
  countryValidation
};
