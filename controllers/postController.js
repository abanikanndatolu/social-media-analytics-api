const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const User = require('../models/User');

const getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const queryObj = { isPublic: true, isActive: true };

    // Filter by author
    if (req.query.author) {
      queryObj.author = req.query.author;
    }

    // Filter by type
    if (req.query.type) {
      queryObj.type = req.query.type;
    }

    // Filter by hashtag
    if (req.query.hashtag) {
      queryObj.hashtags = { $in: [req.query.hashtag.toLowerCase()] };
    }

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      queryObj.createdAt = {};
      if (req.query.startDate) {
        queryObj.createdAt.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        queryObj.createdAt.$lte = new Date(req.query.endDate);
      }
    }

    let query = Post.find(queryObj)
      .populate('author', 'username displayName avatar isVerified')
      .populate('likes.user', 'username displayName')
      .populate('comments.user', 'username displayName')
      .populate('shares.user', 'username displayName');

    // Search functionality
    if (req.query.search) {
      query = Post.find({
        ...queryObj,
        $text: { $search: req.query.search }
      })
      .populate('author', 'username displayName avatar isVerified')
      .populate('likes.user', 'username displayName')
      .populate('comments.user', 'username displayName')
      .populate('shares.user', 'username displayName');
    }

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    const total = await Post.countDocuments(queryObj);
    const posts = await query.skip(startIndex).limit(limit);

    // Increment view count for each post
    const postIds = posts.map(post => post._id);
    await Post.updateMany(
      { _id: { $in: postIds } },
      { $inc: { views: 1 } }
    );

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      pagination,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username displayName avatar isVerified')
      .populate('likes.user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar')
      .populate('shares.user', 'username displayName avatar')
      .populate('mentions', 'username displayName');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Increment view count
    post.views += 1;
    await post.save();

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Check if author exists
    const author = await User.findById(req.body.author);
    if (!author) {
      return res.status(400).json({
        success: false,
        message: 'Author not found'
      });
    }

    // Extract hashtags from content
    const hashtagRegex = /#(\w+)/g;
    const hashtags = [];
    let match;
    while ((match = hashtagRegex.exec(req.body.content)) !== null) {
      hashtags.push(match[1].toLowerCase());
    }

    // Merge with provided hashtags
    if (req.body.hashtags) {
      hashtags.push(...req.body.hashtags.map(tag => tag.toLowerCase()));
    }

    // Remove duplicates
    req.body.hashtags = [...new Set(hashtags)];

    const post = await Post.create(req.body);
    await post.populate('author', 'username displayName avatar isVerified');

    res.status(201).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

const updatePost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('author', 'username displayName avatar isVerified');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Soft delete by setting isActive to false
    post.isActive = false;
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const likePost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user already liked the post
    const existingLike = post.likes.find(
      like => like.user.toString() === req.body.userId
    );

    if (existingLike) {
      return res.status(400).json({
        success: false,
        message: 'Post already liked'
      });
    }

    post.likes.push({ user: req.body.userId });
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post liked successfully',
      likeCount: post.likeCount
    });
  } catch (error) {
    next(error);
  }
};

const unlikePost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Remove like
    post.likes = post.likes.filter(
      like => like.user.toString() !== req.body.userId
    );
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post unliked successfully',
      likeCount: post.likeCount
    });
  } catch (error) {
    next(error);
  }
};

const commentOnPost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    post.comments.push({
      user: req.body.userId,
      content: req.body.content
    });
    await post.save();

    await post.populate('comments.user', 'username displayName avatar');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: post.comments[post.comments.length - 1]
    });
  } catch (error) {
    next(error);
  }
};

const sharePost = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user already shared the post
    const existingShare = post.shares.find(
      share => share.user.toString() === req.body.userId
    );

    if (existingShare) {
      return res.status(400).json({
        success: false,
        message: 'Post already shared'
      });
    }

    post.shares.push({ user: req.body.userId });
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post shared successfully',
      shareCount: post.shareCount
    });
  } catch (error) {
    next(error);
  }
};

const getTrendingHashtags = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    
    // Get trending hashtags from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trendingHashtags = await Post.aggregate([
      {
        $match: {
          isActive: true,
          isPublic: true,
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      { $unwind: '$hashtags' },
      {
        $group: {
          _id: '$hashtags',
          count: { $sum: 1 },
          totalLikes: { $sum: { $size: '$likes' } },
          totalComments: { $sum: { $size: '$comments' } }
        }
      },
      { $sort: { count: -1 } },
      { $limit: limit }
    ]);

    res.status(200).json({
      success: true,
      data: trendingHashtags
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

