const express = require('express');
const {
  getAllPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  commentOnPost,
  sharePost,
  getTrendingHashtags
} = require('../controllers/postController');
const {
  validateCreatePost,
  validateUpdatePost,
  validatePostInteraction,
  validateComment
} = require('../middleware/validation');

const router = express.Router();

// Special routes
router.get('/trending-hashtags', getTrendingHashtags);

// Post interaction routes
router.post('/:id/like', validatePostInteraction, likePost);
router.post('/:id/unlike', validatePostInteraction, unlikePost);
router.post('/:id/comment', validateComment, commentOnPost);
router.post('/:id/share', validatePostInteraction, sharePost);

// CRUD routes
router
  .route('/')
  .get(getAllPosts)
  .post(validateCreatePost, createPost);

router
  .route('/:id')
  .get(getPost)
  .patch(validateUpdatePost, updatePost)
  .delete(deletePost);

module.exports = router;

