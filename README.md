# Social Media Analytics Dashboard API

A powerful RESTful API for social media analytics and insights, providing comprehensive data aggregation, trend analysis, and real-time statistics. Built with Node.js, Express, and MongoDB, featuring advanced analytics capabilities for social media platforms.

## 🚀 Features

### Core Functionality
- **User Management**: Complete user profile management with follower/following relationships
- **Post Management**: CRUD operations for social media posts with rich interactions
- **Analytics Engine**: Advanced data aggregation and analytics for insights
- **Real-time Statistics**: Live metrics and trending content analysis
- **Engagement Tracking**: Comprehensive tracking of likes, comments, shares, and views
- **Content Analysis**: Hashtag performance, content length analysis, and author insights
- **Trend Detection**: Trending hashtags and viral content identification

### Analytics Capabilities
- **Overview Statistics**: Platform-wide metrics and engagement summaries
- **User Analytics**: Individual user performance and activity analysis
- **Engagement Trends**: Time-based engagement patterns and trends
- **Content Performance**: Hashtag analysis and content optimization insights
- **Real-time Monitoring**: Live activity feeds and trending content

### Technical Highlights
- **RESTful Architecture**: Clean, intuitive API design following REST principles
- **MongoDB Aggregation**: Advanced data aggregation pipelines for analytics
- **Time-series Analysis**: Temporal data analysis for trend identification
- **Scalable Design**: Optimized for handling large volumes of social media data
- **Performance Optimization**: Efficient indexing and query optimization

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Date Handling**: Moment.js for date manipulation
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest with Supertest
- **Development**: Nodemon for hot reloading

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- Node.js (version 14.x or higher)
- MongoDB (version 4.x or higher)
- npm or yarn package manager

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd social-media-analytics-api
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
PORT=3002
MONGODB_URI=mongodb://localhost:27017/social_media_analytics
NODE_ENV=development
```

### 4. Database Setup
Ensure MongoDB is running on your system. The application will automatically connect to the database specified in your `MONGODB_URI`.

### 5. Start the Application

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The API will be available at `http://localhost:3002` (or your specified PORT).

## 📚 API Documentation

### Base URL
```
http://localhost:3002/api
```

### User Endpoints

#### Get All Users
```http
GET /api/users
```

**Query Parameters:**
- `search`: Search users by username or display name
- `page`: Page number for pagination (default: 1)
- `limit`: Number of users per page (default: 10)

#### Get Single User
```http
GET /api/users/:id
```

#### Create User
```http
POST /api/users
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "displayName": "John Doe",
  "bio": "Social media enthusiast and content creator"
}
```

#### Update User
```http
PATCH /api/users/:id
Content-Type: application/json

{
  "displayName": "John Smith",
  "bio": "Updated bio description"
}
```

#### Follow User
```http
POST /api/users/:id/follow
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890b"
}
```

#### Unfollow User
```http
POST /api/users/:id/unfollow
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890b"
}
```

#### Get User Statistics
```http
GET /api/users/stats
```

### Post Endpoints

#### Get All Posts
```http
GET /api/posts
```

**Query Parameters:**
- `author`: Filter by author ID
- `type`: Filter by post type (text, image, video, link)
- `hashtag`: Filter by specific hashtag
- `search`: Text search in post content
- `startDate`: Filter posts after this date
- `endDate`: Filter posts before this date
- `sort`: Sort by field (e.g., `-createdAt`, `views`)
- `page`: Page number for pagination (default: 1)
- `limit`: Number of posts per page (default: 10)

#### Get Single Post
```http
GET /api/posts/:id
```

#### Create Post
```http
POST /api/posts
Content-Type: application/json

{
  "content": "This is an amazing post about #technology and #innovation!",
  "author": "60d5ecb74b24a1234567890a",
  "type": "text",
  "hashtags": ["technology", "innovation"],
  "mentions": ["60d5ecb74b24a1234567890b"]
}
```

#### Update Post
```http
PATCH /api/posts/:id
Content-Type: application/json

{
  "content": "Updated post content",
  "hashtags": ["updated", "content"]
}
```

#### Like Post
```http
POST /api/posts/:id/like
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890a"
}
```

#### Unlike Post
```http
POST /api/posts/:id/unlike
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890a"
}
```

#### Comment on Post
```http
POST /api/posts/:id/comment
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890a",
  "content": "Great post! Thanks for sharing."
}
```

#### Share Post
```http
POST /api/posts/:id/share
Content-Type: application/json

{
  "userId": "60d5ecb74b24a1234567890a"
}
```

#### Get Trending Hashtags
```http
GET /api/posts/trending-hashtags?limit=10
```

### Analytics Endpoints

#### Get Overview Statistics
```http
GET /api/analytics/overview
```

**Query Parameters:**
- `startDate`: Start date for analysis period
- `endDate`: End date for analysis period

**Response:**
```json
{
  "success": true,
  "data": {
    "dateRange": {
      "startDate": "2023-06-01T00:00:00.000Z",
      "endDate": "2023-06-30T23:59:59.999Z"
    },
    "overview": {
      "totalPosts": 1250,
      "totalEngagement": 15750,
      "totalLikes": 8500,
      "totalComments": 4250,
      "totalShares": 3000,
      "totalViews": 125000
    },
    "topPosts": [...],
    "postTypeDistribution": [...]
  }
}
```

#### Get User Analytics
```http
GET /api/analytics/users/:userId
```

**Query Parameters:**
- `startDate`: Start date for analysis period
- `endDate`: End date for analysis period

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "username": "johndoe",
      "displayName": "John Doe",
      "followerCount": 1250,
      "followingCount": 850
    },
    "stats": {
      "totalPosts": 45,
      "totalLikes": 1250,
      "totalComments": 320,
      "totalShares": 180,
      "totalViews": 15000,
      "avgEngagementRate": 12.5
    },
    "dailyActivity": [...],
    "topHashtags": [...],
    "bestPosts": [...]
  }
}
```

#### Get Engagement Trends
```http
GET /api/analytics/engagement-trends
```

**Response:**
```json
{
  "success": true,
  "data": {
    "dailyTrends": [...],
    "hourlyPatterns": [...],
    "weeklyPatterns": [...]
  }
}
```

#### Get Content Analytics
```http
GET /api/analytics/content
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hashtagPerformance": [...],
    "contentLengthAnalysis": [...],
    "topAuthors": [...]
  }
}
```

#### Get Real-time Statistics
```http
GET /api/analytics/realtime
```

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2023-06-25T15:30:00.000Z",
    "recentPosts": 25,
    "activeUserCount": 150,
    "trendingHashtags": [...],
    "mostEngagedPost": {...}
  }
}
```

## 📊 Analytics Features

### Overview Analytics
- **Total Posts**: Count of all posts in the specified time period
- **Engagement Metrics**: Comprehensive engagement statistics
- **Top Performing Posts**: Most viewed and engaged content
- **Content Distribution**: Breakdown by post types

### User Analytics
- **Individual Performance**: User-specific metrics and insights
- **Activity Patterns**: Daily posting and engagement patterns
- **Content Analysis**: User's most effective hashtags and content
- **Growth Metrics**: Follower growth and engagement trends

### Engagement Trends
- **Temporal Analysis**: Time-based engagement patterns
- **Peak Activity Hours**: Optimal posting times identification
- **Weekly Patterns**: Day-of-week engagement analysis
- **Trend Identification**: Growing and declining engagement patterns

### Content Analytics
- **Hashtag Performance**: Most effective hashtags and their reach
- **Content Length Analysis**: Optimal content length insights
- **Author Rankings**: Top performing content creators
- **Viral Content Detection**: Identification of trending content

### Real-time Monitoring
- **Live Activity Feed**: Current platform activity
- **Trending Content**: Real-time trending hashtags and posts
- **Active Users**: Currently active user count
- **Engagement Spikes**: Real-time engagement monitoring

## 📈 Data Models

### User Schema
```javascript
{
  username: String,         // Unique username (required)
  email: String,           // User email (required, unique)
  displayName: String,     // Display name (required)
  bio: String,             // User biography
  avatar: String,          // Avatar image URL
  followers: [ObjectId],   // Array of follower user IDs
  following: [ObjectId],   // Array of following user IDs
  isVerified: Boolean,     // Verification status
  isActive: Boolean,       // Account status
  joinedAt: Date,          // Account creation date
  lastActiveAt: Date       // Last activity timestamp
}
```

### Post Schema
```javascript
{
  content: String,         // Post content (required)
  author: ObjectId,        // Reference to User (required)
  type: String,            // Post type (text, image, video, link)
  media: {
    url: String,           // Media URL
    type: String           // Media type
  },
  hashtags: [String],      // Array of hashtags
  mentions: [ObjectId],    // Array of mentioned user IDs
  likes: [{
    user: ObjectId,        // User who liked
    likedAt: Date          // Like timestamp
  }],
  comments: [{
    user: ObjectId,        // Comment author
    content: String,       // Comment content
    commentedAt: Date      // Comment timestamp
  }],
  shares: [{
    user: ObjectId,        // User who shared
    sharedAt: Date         // Share timestamp
  }],
  views: Number,           // View count
  isPublic: Boolean,       // Visibility status
  isActive: Boolean,       // Post status
  createdAt: Date,         // Creation timestamp
  updatedAt: Date          // Last update timestamp
}
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Test Coverage
- **Analytics Tests**: Data aggregation and calculation testing
- **User Management Tests**: User CRUD operations and relationships
- **Post Management Tests**: Post interactions and engagement tracking
- **Integration Tests**: Full API endpoint testing

## 📁 Project Structure

```
social-media-analytics-api/
├── controllers/              # Request handlers and business logic
│   ├── analyticsController.js
│   ├── postController.js
│   └── userController.js
├── middleware/              # Custom middleware functions
│   ├── errorHandler.js     # Global error handling
│   └── validation.js       # Input validation rules
├── models/                 # Database models and schemas
│   ├── Post.js
│   └── User.js
├── routes/                 # API route definitions
│   ├── analytics.js
│   ├── posts.js
│   └── users.js
├── tests/                  # Test files
│   ├── analytics.test.js
│   └── setup.js
├── utils/                  # Utility functions
├── .env                    # Environment variables
├── .gitignore             # Git ignore rules
├── jest.config.js         # Jest testing configuration
├── package.json           # Project dependencies and scripts
├── README.md              # Project documentation
└── server.js              # Application entry point
```

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3002
MONGODB_URI=mongodb://your-production-db-url
```

### Production Considerations
- **Database Optimization**: Implement proper indexing for analytics queries
- **Caching**: Use Redis for frequently accessed analytics data
- **Rate Limiting**: Implement stricter rate limits for analytics endpoints
- **Monitoring**: Set up comprehensive monitoring for performance metrics
- **Scaling**: Consider horizontal scaling for high-volume analytics

### Performance Optimization
- **Database Indexing**: Optimize indexes for analytics queries
- **Aggregation Pipelines**: Efficient MongoDB aggregation for analytics
- **Caching Strategy**: Cache frequently requested analytics data
- **Query Optimization**: Optimize complex analytics queries

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15-minute window per IP
- **CORS Protection**: Configurable cross-origin resource sharing
- **Input Validation**: Comprehensive validation for all endpoints
- **Data Sanitization**: Protection against injection attacks

## 📊 Analytics Use Cases

### Dashboard Applications
- **Social Media Management**: Platform analytics for social media managers
- **Content Strategy**: Data-driven content planning and optimization
- **Influencer Analytics**: Performance tracking for content creators
- **Brand Monitoring**: Brand mention and engagement tracking

### Business Intelligence
- **Engagement Analysis**: Understanding audience engagement patterns
- **Content Performance**: Identifying high-performing content types
- **User Behavior**: Analyzing user interaction patterns
- **Trend Analysis**: Identifying emerging trends and topics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Express.js community for the excellent framework
- MongoDB team for powerful aggregation capabilities
- Moment.js team for date manipulation utilities
- Jest community for comprehensive testing framework
## 📞 Support

For support, email abanikanndatolulope@gmail.com or create an issue in the repository.

---

**Built with ❤️ by [AbanikanndaTolu]**

