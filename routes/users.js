const express = require('express');
const {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  followUser,
  unfollowUser,
  getUserStats
} = require('../controllers/userController');
const {
  validateCreateUser,
  validateUpdateUser,
  validatePostInteraction
} = require('../middleware/validation');

const router = express.Router();

// User statistics route
router.get('/stats', getUserStats);

// Follow/unfollow routes
router.post('/:id/follow', validatePostInteraction, followUser);
router.post('/:id/unfollow', validatePostInteraction, unfollowUser);

// CRUD routes
router
  .route('/')
  .get(getAllUsers)
  .post(validateCreateUser, createUser);

router
  .route('/:id')
  .get(getUser)
  .patch(validateUpdateUser, updateUser)
  .delete(deleteUser);

module.exports = router;

