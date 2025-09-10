import { NextResponse } from 'next/server';

export async function GET() {
  // Mock data for testing the social media feed component
  const mockAnalytics = {
    total_mentions: 45,
    sentiment_breakdown: {
      positive: 12,
      negative: 18,
      neutral: 15
    },
    urgency_breakdown: {
      high: 8,
      medium: 22,
      low: 15
    },
    hazard_types: {
      'coastal_flooding': 15,
      'storm_surge': 12,
      'hurricane': 8,
      'high_tide': 6,
      'beach_erosion': 4
    },
    engagement_stats: {
      avg_likes: 23.5,
      avg_retweets: 8.2,
      total_engagement: 1247
    },
    last_updated: new Date().toISOString()
  };

  const mockPosts = [
    {
      id: 'reddit1',
      text: 'High tide warning issued for coastal areas. Residents advised to move vehicles to higher ground. Saw flooding on Beach Road this morning. #CoastalFlooding #Safety',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      author: {
        username: 'weather_watcher_FL',
        name: 'Florida Weather Watcher',
        location: 'r/weather'
      },
      location: {
        type: 'subreddit',
        name: 'Miami Beach, Florida'
      },
      sentiment: 'Negative' as const,
      polarity: -0.3,
      urgency: 'high' as const,
      hazard_type: 'high_tide',
      metrics: {
        upvotes: 156,
        comments: 67,
        score: 342
      },
      processed_at: new Date().toISOString(),
      source: 'reddit',
      url: 'https://reddit.com/r/weather/comments/example1'
    },
    {
      id: 'news1',
      text: 'NOAA Issues Storm Surge Watch for Gulf Coast Communities. Residents in low-lying areas should prepare for possible evacuation as tropical storm approaches.',
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
      author: {
        username: 'NOAA_Weather',
        name: 'NOAA National Weather Service',
        location: 'Government Alert'
      },
      location: {
        type: 'government',
        name: 'Gulf Coast, Texas'
      },
      sentiment: 'Negative' as const,
      polarity: -0.5,
      urgency: 'high' as const,
      hazard_type: 'storm_surge',
      metrics: {
        retweet_count: 234,
        like_count: 167,
        reply_count: 45
      },
      processed_at: new Date().toISOString(),
      source: 'government'
    },
    {
      id: 'reddit2',
      text: 'Beautiful sunset at the beach tonight! Perfect weather for evening walks. Love our coastline! 🌅 No storms in sight.',
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      author: {
        username: 'beachwalker2024',
        name: 'Santa Monica Local',
        location: 'r/CoastalEngineering'
      },
      location: {
        type: 'subreddit', 
        name: 'Santa Monica, California'
      },
      sentiment: 'Positive' as const,
      polarity: 0.8,
      urgency: 'low' as const,
      hazard_type: 'none',
      metrics: {
        upvotes: 89,
        comments: 15,
        score: 12
      },
      processed_at: new Date().toISOString(),
      source: 'reddit',
      url: 'https://reddit.com/r/CoastalEngineering/comments/example2'
    },
    {
      id: 'news2',
      text: 'CNN Weather: Hurricane tracking northeast, coastal erosion expected along Outer Banks. Beach access roads may flood during high tide.',
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
      author: {
        username: 'CNN_Weather',
        name: 'CNN Weather Team',
        location: 'News Source'
      },
      location: {
        type: 'news',
        name: 'Outer Banks, North Carolina'
      },
      sentiment: 'Negative' as const,
      polarity: -0.4,
      urgency: 'medium' as const,
      hazard_type: 'hurricane',
      metrics: {
        retweet_count: 180,
        like_count: 95,
        reply_count: 32
      },
      processed_at: new Date().toISOString(),
      source: 'news'
    },
    {
      id: 'reddit3',
      text: 'r/flooding: Anyone else seeing the beach erosion getting worse this year? The dunes are really taking a beating. Climate change is real.',
      created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      author: {
        username: 'coastal_scientist',
        name: 'Marine Science Student',
        location: 'r/flooding'
      },
      location: {
        type: 'subreddit',
        name: 'Cape Cod, Massachusetts'
      },
      sentiment: 'Negative' as const,
      polarity: -0.2,
      urgency: 'medium' as const,
      hazard_type: 'beach_erosion',
      metrics: {
        upvotes: 45,
        comments: 28,
        score: 73
      },
      processed_at: new Date().toISOString(),
      source: 'reddit',
      url: 'https://reddit.com/r/flooding/comments/example3'
    }
  ];

  return NextResponse.json({
    success: true,
    data: {
      posts: mockPosts,
      analytics: mockAnalytics,
      count: mockPosts.length
    },
    message: 'FREE monitoring demo data - Reddit, News RSS, Government sources (No API costs!)'
  });
}
