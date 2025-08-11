// Test setup file
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/social_media_analytics_test';

// Increase timeout for database operations
jest.setTimeout(30000);

