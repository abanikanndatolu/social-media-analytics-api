const { body, query } = require('express-validator');

const validateCreateUser = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('displayName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Display name is required and must be between 1 and 50 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Bio cannot be more than 200 characters')
];

const validateUpdateUser = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('displayName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Display name must be between 1 and 50 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Bio cannot be more than 200 characters')
];

const validateCreatePost = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Post content is required and must be between 1 and 500 characters'),
  body('author')
    .isMongoId()
    .withMessage('Author must be a valid user ID'),
  body('type')
    .optional()
    .isIn(['text', 'image', 'video', 'link'])
    .withMessage('Post type must be one of: text, image, video, link'),
  body('hashtags')
    .optional()
    .isArray()
    .withMessage('Hashtags must be an array'),
  body('mentions')
    .optional()
    .isArray()
    .withMessage('Mentions must be an array')
];

const validateUpdatePost = [
  body('content')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Post content must be between 1 and 500 characters'),
  body('type')
    .optional()
    .isIn(['text', 'image', 'video', 'link'])
    .withMessage('Post type must be one of: text, image, video, link'),
  body('hashtags')
    .optional()
    .isArray()
    .withMessage('Hashtags must be an array'),
  body('mentions')
    .optional()
    .isArray()
    .withMessage('Mentions must be an array')
];

const validatePostInteraction = [
  body('userId')
    .isMongoId()
    .withMessage('User ID is required and must be valid')
];

const validateComment = [
  body('userId')
    .isMongoId()
    .withMessage('User ID is required and must be valid'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Comment content is required and must be between 1 and 200 characters')
];

const validateAnalyticsQuery = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  query('userId')
    .optional()
    .isMongoId()
    .withMessage('User ID must be valid'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateCreatePost,
  validateUpdatePost,
  validatePostInteraction,
  validateComment,
  validateAnalyticsQuery
};

