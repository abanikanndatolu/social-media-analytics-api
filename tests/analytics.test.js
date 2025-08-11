const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Post = require('../models/Post');

// Test database
const MONGODB_URI = 'mongodb://localhost:27017/social_media_analytics_test';

describe('Analytics Endpoints', () => {
  let userId;
  let postId;

  beforeAll(async () => {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create test user
    const user = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      displayName: 'Test User'
    });
    userId = user._id;

    // Create test post
    const post = await Post.create({
      content: 'This is a test post #testing',
      author: userId,
      likes: [{ user: userId }],
      comments: [{ user: userId, content: 'Test comment' }],
      views: 100
    });
    postId = post._id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/analytics/overview', () => {
    it('should get overview statistics', async () => {
      const response = await request(app)
        .get('/api/analytics/overview')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.overview).toBeDefined();
      expect(response.body.data.overview.totalPosts).toBe(1);
      expect(response.body.data.topPosts).toBeDefined();
      expect(response.body.data.postTypeDistribution).toBeDefined();
    });

    it('should filter by date range', async () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 1);
      const endDate = new Date();

      const response = await request(app)
        .get(`/api/analytics/overview?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.dateRange).toBeDefined();
    });
  });

  describe('GET /api/analytics/users/:userId', () => {
    it('should get user analytics', async () => {
      const response = await request(app)
        .get(`/api/analytics/users/${userId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.username).toBe('testuser');
      expect(response.body.data.stats).toBeDefined();
      expect(response.body.data.stats.totalPosts).toBe(1);
    });

    it('should not get analytics for non-existent user', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/analytics/users/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/analytics/engagement-trends', () => {
    it('should get engagement trends', async () => {
      const response = await request(app)
        .get('/api/analytics/engagement-trends')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.dailyTrends).toBeDefined();
      expect(response.body.data.hourlyPatterns).toBeDefined();
      expect(response.body.data.weeklyPatterns).toBeDefined();
    });
  });

  describe('GET /api/analytics/content', () => {
    it('should get content analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/content')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.hashtagPerformance).toBeDefined();
      expect(response.body.data.contentLengthAnalysis).toBeDefined();
      expect(response.body.data.topAuthors).toBeDefined();
    });
  });

  describe('GET /api/analytics/realtime', () => {
    it('should get realtime statistics', async () => {
      const response = await request(app)
        .get('/api/analytics/realtime')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.timestamp).toBeDefined();
      expect(response.body.data.recentPosts).toBeDefined();
      expect(response.body.data.activeUserCount).toBeDefined();
      expect(response.body.data.trendingHashtags).toBeDefined();
    });
  });
});

