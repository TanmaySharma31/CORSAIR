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
      id: 'test1',
      text: 'High tide warning issued for coastal areas. Residents advised to move vehicles to higher ground. #CoastalFlooding #Safety',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      author: {
        username: 'NWS_Coast',
        name: 'National Weather Service - Coast',
        location: 'Miami, FL'
      },
      location: {
        type: 'city',
        name: 'Miami Beach, Florida'
      },
      sentiment: 'Negative' as const,
      polarity: -0.3,
      urgency: 'high' as const,
      hazard_type: 'high_tide',
      metrics: {
        retweet_count: 156,
        like_count: 342,
        reply_count: 67
      },
      processed_at: new Date().toISOString(),
      source: 'twitter'
    },
    {
      id: 'test2',
      text: 'Beautiful sunset at the beach tonight! Perfect weather for evening walks. Love our coastline! 🌅',
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      author: {
        username: 'beachwalker2024',
        name: 'Sarah Johnson',
        location: 'Santa Monica, CA'
      },
      location: {
        type: 'city', 
        name: 'Santa Monica, California'
      },
      sentiment: 'Positive' as const,
      polarity: 0.8,
      urgency: 'low' as const,
      hazard_type: 'none',
      metrics: {
        retweet_count: 12,
        like_count: 89,
        reply_count: 15
      },
      processed_at: new Date().toISOString(),
      source: 'twitter'
    },
    {
      id: 'test3',
      text: 'Storm surge watch in effect for the next 24 hours. Coastal communities should prepare for possible flooding.',
      created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      author: {
        username: 'emergency_alert',
        name: 'Emergency Management',
        location: 'Houston, TX'
      },
      location: {
        type: 'city',
        name: 'Galveston, Texas'
      },
      sentiment: 'Negative' as const,
      polarity: -0.5,
      urgency: 'medium' as const,
      hazard_type: 'storm_surge',
      metrics: {
        retweet_count: 234,
        like_count: 167,
        reply_count: 45
      },
      processed_at: new Date().toISOString(),
      source: 'twitter'
    }
  ];

  return NextResponse.json({
    success: true,
    data: {
      posts: mockPosts,
      analytics: mockAnalytics,
      count: mockPosts.length
    },
    message: 'Mock data for testing - replace with real social media monitoring data'
  });
}
