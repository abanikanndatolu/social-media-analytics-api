const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const User = require('../models/User');
const moment = require('moment');

const getOverviewStats = async (req, res, next) => {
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

    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    const dateFilter = {
      createdAt: { $gte: startDate, $lte: endDate },
      isActive: true,
      isPublic: true
    };

    // Total posts in date range
    const totalPosts = await Post.countDocuments(dateFilter);

    // Total engagement (likes + comments + shares)
    const engagementStats = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalLikes: { $sum: { $size: '$likes' } },
          totalComments: { $sum: { $size: '$comments' } },
          totalShares: { $sum: { $size: '$shares' } },
          totalViews: { $sum: '$views' }
        }
      }
    ]);

    const engagement = engagementStats[0] || {
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      totalViews: 0
    };

    // Top performing posts
    const topPosts = await Post.find(dateFilter)
      .populate('author', 'username displayName')
      .sort({ views: -1 })
      .limit(5)
      .select('content author views likeCount commentCount shareCount engagementRate');

    // Post type distribution
    const postTypeStats = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          avgLikes: { $avg: { $size: '$likes' } },
          avgComments: { $avg: { $size: '$comments' } }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        dateRange: {
          startDate,
          endDate
        },
        overview: {
          totalPosts,
          totalEngagement: engagement.totalLikes + engagement.totalComments + engagement.totalShares,
          ...engagement
        },
        topPosts,
        postTypeDistribution: postTypeStats
      }
    });
  } catch (error) {
    next(error);
  }
};

const getUserAnalytics = async (req, res, next) => {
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

    const userId = req.params.userId;
    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const dateFilter = {
      author: userId,
      createdAt: { $gte: startDate, $lte: endDate },
      isActive: true
    };

    // User's post statistics
    const userStats = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          totalLikes: { $sum: { $size: '$likes' } },
          totalComments: { $sum: { $size: '$comments' } },
          totalShares: { $sum: { $size: '$shares' } },
          totalViews: { $sum: '$views' },
          avgEngagementRate: { $avg: '$engagementRate' }
        }
      }
    ]);

    const stats = userStats[0] || {
      totalPosts: 0,
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      totalViews: 0,
      avgEngagementRate: 0
    };

    // Daily post activity
    const dailyActivity = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          posts: { $sum: 1 },
          likes: { $sum: { $size: '$likes' } },
          comments: { $sum: { $size: '$comments' } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Most used hashtags
    const topHashtags = await Post.aggregate([
      { $match: dateFilter },
      { $unwind: '$hashtags' },
      {
        $group: {
          _id: '$hashtags',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Best performing posts
    const bestPosts = await Post.find(dateFilter)
      .sort({ views: -1 })
      .limit(5)
      .select('content views likeCount commentCount shareCount engagementRate createdAt');

    res.status(200).json({
      success: true,
      data: {
        user: {
          username: user.username,
          displayName: user.displayName,
          followerCount: user.followerCount,
          followingCount: user.followingCount
        },
        dateRange: {
          startDate,
          endDate
        },
        stats,
        dailyActivity,
        topHashtags,
        bestPosts
      }
    });
  } catch (error) {
    next(error);
  }
};

const getEngagementTrends = async (req, res, next) => {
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

    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    const dateFilter = {
      createdAt: { $gte: startDate, $lte: endDate },
      isActive: true,
      isPublic: true
    };

    // Daily engagement trends
    const dailyTrends = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          posts: { $sum: 1 },
          likes: { $sum: { $size: '$likes' } },
          comments: { $sum: { $size: '$comments' } },
          shares: { $sum: { $size: '$shares' } },
          views: { $sum: '$views' }
        }
      },
      {
        $addFields: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          totalEngagement: { $add: ['$likes', '$comments', '$shares'] },
          engagementRate: {
            $cond: {
              if: { $eq: ['$views', 0] },
              then: 0,
              else: { $multiply: [{ $divide: [{ $add: ['$likes', '$comments', '$shares'] }, '$views'] }, 100] }
            }
          }
        }
      },
      { $sort: { date: 1 } }
    ]);

    // Hourly posting patterns
    const hourlyPatterns = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          posts: { $sum: 1 },
          avgLikes: { $avg: { $size: '$likes' } },
          avgComments: { $avg: { $size: '$comments' } }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Weekly patterns
    const weeklyPatterns = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' },
          posts: { $sum: 1 },
          avgLikes: { $avg: { $size: '$likes' } },
          avgComments: { $avg: { $size: '$comments' } }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        dateRange: {
          startDate,
          endDate
        },
        dailyTrends,
        hourlyPatterns,
        weeklyPatterns
      }
    });
  } catch (error) {
    next(error);
  }
};

const getContentAnalytics = async (req, res, next) => {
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

    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    const dateFilter = {
      createdAt: { $gte: startDate, $lte: endDate },
      isActive: true,
      isPublic: true
    };

    // Hashtag performance
    const hashtagPerformance = await Post.aggregate([
      { $match: dateFilter },
      { $unwind: '$hashtags' },
      {
        $group: {
          _id: '$hashtags',
          count: { $sum: 1 },
          totalLikes: { $sum: { $size: '$likes' } },
          totalComments: { $sum: { $size: '$comments' } },
          totalViews: { $sum: '$views' },
          avgEngagement: { $avg: '$engagementRate' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    // Content length analysis
    const contentLengthAnalysis = await Post.aggregate([
      { $match: dateFilter },
      {
        $addFields: {
          contentLength: { $strLenCP: '$content' },
          lengthCategory: {
            $switch: {
              branches: [
                { case: { $lte: [{ $strLenCP: '$content' }, 50] }, then: 'short' },
                { case: { $lte: [{ $strLenCP: '$content' }, 150] }, then: 'medium' },
                { case: { $gt: [{ $strLenCP: '$content' }, 150] }, then: 'long' }
              ],
              default: 'medium'
            }
          }
        }
      },
      {
        $group: {
          _id: '$lengthCategory',
          count: { $sum: 1 },
          avgLikes: { $avg: { $size: '$likes' } },
          avgComments: { $avg: { $size: '$comments' } },
          avgViews: { $avg: '$views' },
          avgEngagement: { $avg: '$engagementRate' }
        }
      }
    ]);

    // Top authors by engagement
    const topAuthors = await Post.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$author',
          posts: { $sum: 1 },
          totalLikes: { $sum: { $size: '$likes' } },
          totalComments: { $sum: { $size: '$comments' } },
          totalViews: { $sum: '$views' },
          avgEngagement: { $avg: '$engagementRate' }
        }
      },
      { $sort: { avgEngagement: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'author'
        }
      },
      { $unwind: '$author' },
      {
        $project: {
          username: '$author.username',
          displayName: '$author.displayName',
          posts: 1,
          totalLikes: 1,
          totalComments: 1,
          totalViews: 1,
          avgEngagement: { $round: ['$avgEngagement', 2] }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        dateRange: {
          startDate,
          endDate
        },
        hashtagPerformance,
        contentLengthAnalysis,
        topAuthors
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRealtimeStats = async (req, res, next) => {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Posts in the last hour
    const recentPosts = await Post.countDocuments({
      createdAt: { $gte: oneHourAgo },
      isActive: true
    });

    // Active users in the last hour (users who posted or interacted)
    const activeUsers = await Post.distinct('author', {
      createdAt: { $gte: oneHourAgo },
      isActive: true
    });

    // Trending hashtags in the last 24 hours
    const trendingHashtags = await Post.aggregate([
      {
        $match: {
          createdAt: { $gte: oneDayAgo },
          isActive: true,
          isPublic: true
        }
      },
      { $unwind: '$hashtags' },
      {
        $group: {
          _id: '$hashtags',
          count: { $sum: 1 },
          recentCount: {
            $sum: {
              $cond: [{ $gte: ['$createdAt', oneHourAgo] }, 1, 0]
            }
          }
        }
      },
      { $sort: { recentCount: -1, count: -1 } },
      { $limit: 5 }
    ]);

    // Most engaged post in the last hour
    const mostEngagedPost = await Post.findOne({
      createdAt: { $gte: oneHourAgo },
      isActive: true,
      isPublic: true
    })
    .populate('author', 'username displayName')
    .sort({ engagementRate: -1 })
    .select('content author likeCount commentCount shareCount views engagementRate');

    res.status(200).json({
      success: true,
      data: {
        timestamp: now,
        recentPosts,
        activeUserCount: activeUsers.length,
        trendingHashtags,
        mostEngagedPost
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverviewStats,
  getUserAnalytics,
  getEngagementTrends,
  getContentAnalytics,
  getRealtimeStats
};

