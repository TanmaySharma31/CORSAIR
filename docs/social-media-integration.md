# 🌊 CORSAIR Social Media Integration

## Overview

The CORSAIR Social Media Integration provides real-time monitoring and analysis of social media platforms to detect, track, and analyze coastal hazard-related content. This system combines advanced NLP, sentiment analysis, and geolocation capabilities to provide actionable intelligence for emergency management.

## Features

### 📱 Real-Time Monitoring
- **Twitter/X Integration**: Monitor tweets with coastal hazard keywords
- **Sentiment Analysis**: Classify posts as positive, negative, or neutral using TextBlob
- **Location Detection**: Extract and validate coastal locations using geopy and spaCy NER
- **Urgency Classification**: Categorize posts by urgency level (high, medium, low)

### 📊 Advanced Analytics
- **Sentiment Breakdown**: Visual representation of public sentiment
- **Hazard Type Distribution**: Track most common coastal hazards mentioned
- **Location Hotspots**: Identify areas with highest social media activity
- **Engagement Metrics**: Monitor likes, retweets, and replies
- **Trending Keywords**: Track popular hashtags and terms

### 🎯 Intelligent Filtering
- **Coastal Focus**: Only processes content from coastal areas in India
- **Hazard Detection**: Uses ML to identify genuine hazard-related content
- **Spam Filtering**: Excludes irrelevant or promotional content
- **Geographic Clustering**: Groups related posts by location

## System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Twitter API   │    │   Python Service │    │   Firebase DB   │
│                 │────│                  │────│                 │
│ • Real-time     │    │ • NLP Processing │    │ • Data Storage  │
│ • Tweet Stream  │    │ • Sentiment      │    │ • Analytics     │
│ • Geolocation   │    │ • Classification │    │ • Persistence   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Next.js App   │    │    API Routes    │    │  React Components│
│                 │────│                  │────│                 │
│ • Dashboard     │    │ • Data Fetching  │    │ • Feed Display  │
│ • Visualization │    │ • Monitor Control│    │ • Analytics     │
│ • User Interface│    │ • Status Check   │    │ • Management    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Quick Start

### 1. Setup Python Environment
```bash
# Windows
.\quick-setup-social-media.bat

# Unix/Linux/macOS
./quick-setup-social-media.sh
```

### 2. Configure API Keys

#### Twitter API Setup
1. Visit [Twitter Developer Portal](https://developer.twitter.com)
2. Create a new app and get Bearer Token
3. Create `python-services/.env`:
   ```
   TWITTER_BEARER_TOKEN=your_bearer_token_here
   ```

#### Firebase Setup
1. Go to Firebase Console > Project Settings > Service Accounts
2. Generate new private key
3. Save as `python-services/firebase-admin-key.json`

### 3. Start the System
```bash
# Start the Next.js app
npm run dev

# In another terminal, start Python monitoring
cd python-services
python social_media_monitor.py
```

### 4. Access the Dashboard
1. Open http://localhost:9002
2. Sign in as an Official
3. Navigate to Dashboard > Social Media

## API Endpoints

### `/api/social-media/data`
**GET** - Retrieve social media posts and analytics
```json
{
  "success": true,
  "data": {
    "posts": [...],
    "analytics": {...},
    "count": 25
  }
}
```

### `/api/social-media/monitor`
**POST** - Start monitoring with keywords
```json
{
  "keywords": ["tsunami", "flooding", "storm surge"]
}
```

### `/api/social-media/test-data`
**GET** - Get test data for development
```json
{
  "success": true,
  "data": {
    "posts": [...],
    "analytics": {...}
  },
  "message": "Mock data for testing"
}
```

## Data Structure

### Social Media Post
```typescript
interface SocialMediaPost {
  id: string;
  text: string;
  created_at: string;
  author: {
    username: string;
    name: string;
    location: string;
  };
  location?: {
    type: string;
    name: string;
  };
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  polarity: number;
  urgency: 'high' | 'medium' | 'low';
  hazard_type: string;
  metrics: {
    retweet_count: number;
    like_count: number;
    reply_count: number;
  };
  processed_at: string;
  source: string;
}
```

### Analytics Data
```typescript
interface AnalyticsData {
  total_mentions: number;
  sentiment_breakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
  urgency_breakdown: {
    high: number;
    medium: number;
    low: number;
  };
  hazard_types: Record<string, number>;
  engagement_stats: {
    avg_likes: number;
    avg_retweets: number;
    total_engagement: number;
  };
  location_hotspots: Array<{
    location: string;
    mentions: number;
    risk_level: 'high' | 'medium' | 'low';
  }>;
  last_updated: string;
}
```

## Components

### 🔄 Social Media Management (`SocialMediaManagement.tsx`)
- **Purpose**: Main dashboard for social media monitoring
- **Features**: System status, monitoring controls, tabbed interface
- **Tabs**: Feed, Analytics, Settings

### 📊 Analytics Dashboard (`SocialMediaAnalyticsDashboard.tsx`)
- **Purpose**: Comprehensive analytics and visualization
- **Features**: Key metrics, sentiment analysis, location hotspots
- **Visualizations**: Charts, maps, trend analysis

### 📱 Social Media Feed (`OfficialSocialMediaFeed.tsx`)
- **Purpose**: Real-time social media post display
- **Features**: Post filtering, search, engagement metrics
- **Interactions**: Like, share, reply tracking

## Monitoring Keywords

The system monitors these coastal hazard keywords by default:
- `tsunami`
- `flooding`
- `storm surge`
- `coastal erosion`
- `hurricane`
- `high tide`
- `beach erosion`
- `sea level rise`
- `coastal flooding`

## Location Detection

The system focuses on coastal areas in India and uses:
- **Coastal Keywords**: beach, coast, port, marina, harbor, bay, gulf, sea, ocean
- **Geographic Validation**: Coordinates within 100km of coastline
- **Named Entity Recognition**: spaCy NER for location extraction
- **Geocoding**: Nominatim for address resolution

## Sentiment Analysis

Using TextBlob for sentiment classification:
- **Positive**: Polarity > 0.1
- **Negative**: Polarity < -0.1
- **Neutral**: -0.1 ≤ Polarity ≤ 0.1

## Security & Privacy

- **No Personal Data Storage**: Only public social media data
- **API Rate Limiting**: Respects Twitter API limits
- **Data Retention**: 30-day automatic cleanup
- **Anonymization**: User identifiers are hashed

## Troubleshooting

### Common Issues

#### 1. Python Service Not Starting
```bash
# Check Python version
python --version  # Should be 3.8+

# Reinstall dependencies
pip install -r requirements.txt

# Test spaCy model
python -c "import spacy; nlp = spacy.load('en_core_web_sm')"
```

#### 2. Twitter API Errors
- Verify Bearer Token is correct
- Check API usage limits
- Ensure app has read permissions

#### 3. Firebase Connection Issues
- Verify service account key path
- Check Firebase project permissions
- Ensure Firestore is enabled

#### 4. No Data Appearing
- Check network connectivity
- Verify API endpoints are working
- Test with mock data first

### Debug Mode
```bash
# Enable debug logging
cd python-services
python social_media_monitor.py --debug

# Test with specific keywords
python social_media_monitor.py "tsunami,flooding"
```

## Performance Optimization

### Database Optimization
- **Indexing**: Automatic indexing on timestamp and location
- **Pagination**: Large datasets are paginated
- **Caching**: 5-minute cache for analytics data

### API Optimization
- **Rate Limiting**: Respects Twitter API limits (2M tweets/month)
- **Batching**: Processes posts in batches of 100
- **Filtering**: Pre-filters irrelevant content

### UI Optimization
- **Lazy Loading**: Components load data as needed
- **Virtual Scrolling**: Handles large post lists efficiently
- **Debounced Search**: Reduces API calls during search

## Deployment

### Production Deployment
1. Set up production Firebase project
2. Configure environment variables
3. Deploy Python service to cloud (AWS/GCP/Azure)
4. Set up monitoring and alerts
5. Configure backup and disaster recovery

### Environment Variables
```bash
# Production .env
TWITTER_BEARER_TOKEN=prod_token
FIREBASE_PROJECT_ID=corsair-prod
ENVIRONMENT=production
LOG_LEVEL=info
```

## Monitoring & Alerts

The system includes built-in monitoring:
- **Health Checks**: Automatic service status monitoring
- **Error Tracking**: Failed API calls and processing errors
- **Performance Metrics**: Processing speed and memory usage
- **Data Quality**: Sentiment accuracy and location validation

## Future Enhancements

### Planned Features
- **Facebook Integration**: Monitor Facebook posts and pages
- **Instagram Integration**: Analyze Instagram stories and posts
- **Reddit Monitoring**: Track coastal hazard discussions
- **YouTube Analysis**: Monitor coastal hazard videos
- **Multi-language Support**: Expand beyond English
- **AI Prediction**: Predict hazard severity from social signals

### Advanced Analytics
- **Trend Prediction**: Forecast hazard likelihood
- **Influence Mapping**: Identify key social media influencers
- **Cross-platform Correlation**: Compare data across platforms
- **Real-time Alerts**: Instant notifications for high-urgency posts

## Support

For technical support or feature requests:
1. Check this documentation
2. Review troubleshooting section
3. Check GitHub issues
4. Contact development team

---

**Built with ❤️ for coastal safety and emergency management**
