const express = require('express');
const {
  getOverviewStats,
  getUserAnalytics,
  getEngagementTrends,
  getContentAnalytics,
  getRealtimeStats
} = require('../controllers/analyticsController');
const {
  validateAnalyticsQuery
} = require('../middleware/validation');

const router = express.Router();

// Analytics routes
router.get('/overview', validateAnalyticsQuery, getOverviewStats);
router.get('/engagement-trends', validateAnalyticsQuery, getEngagementTrends);
router.get('/content', validateAnalyticsQuery, getContentAnalytics);
router.get('/realtime', getRealtimeStats);
router.get('/users/:userId', validateAnalyticsQuery, getUserAnalytics);

module.exports = router;

