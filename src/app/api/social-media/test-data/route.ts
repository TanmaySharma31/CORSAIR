import { NextResponse } from 'next/server';

export async function GET() {
  const currentDate = new Date();
  
  // Generate realistic test data with recent timestamps
  const testPosts = [
    {
      id: `reddit_test_${Date.now()}_1`,
      text: "Severe coastal flooding reported in Mumbai's Bandra-Kurla Complex. Water level has risen 3 feet above normal high tide. Emergency services are on standby.",
      created_at: new Date(currentDate.getTime() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      author: "MumbaiFloodAlert",
      location: "r/Mumbai",
      source: "reddit",
      url: "https://reddit.com/r/Mumbai/comments/test123",
      sentiment: "negative",
      urgency: "high",
      hazard_type: "coastal flooding",
      engagement: { upvotes: 234, comments: 89, score: 201 }
    },
    {
      id: `reddit_test_${Date.now()}_2`,
      text: "Strong winds and rough seas along Tamil Nadu coast. Fishing boats advised to return to harbor immediately. Coastal communities on high alert.",
      created_at: new Date(currentDate.getTime() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
      author: "TamilNaduCoastalWatch",
      location: "r/TamilNadu",
      source: "reddit",
      url: "https://reddit.com/r/TamilNadu/comments/test124",
      sentiment: "negative",
      urgency: "medium",
      hazard_type: "rough seas",
      engagement: { upvotes: 156, comments: 45, score: 134 }
    },
    {
      id: `news_test_${Date.now()}_1`,
      text: "Cyclone Alert: IMD issues orange warning for Odisha and West Bengal coastline. Wind speeds expected to reach 120 kmph in next 24 hours.",
      created_at: new Date(currentDate.getTime() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
      author: "Indian Express",
      location: "Odisha",
      source: "news",
      url: "https://indianexpress.com/test-cyclone-alert",
      sentiment: "negative",
      urgency: "high",
      hazard_type: "cyclone",
      engagement: { shares: 567, likes: 892, comments: 123 }
    },
    {
      id: `gov_test_${Date.now()}_1`,
      text: "Kerala State Disaster Management: Red alert issued for Alappuzha and Kottayam districts due to storm surge risk. Evacuation centers prepared.",
      created_at: new Date(currentDate.getTime() - 7 * 60 * 60 * 1000).toISOString(), // 7 hours ago
      author: "Kerala SDMA",
      location: "Kerala",
      source: "government",
      url: "https://kerala.gov.in/disaster-alerts/test",
      sentiment: "negative",
      urgency: "high",
      hazard_type: "storm surge",
      engagement: { views: 2450, shares: 178 }
    },
    {
      id: `reddit_test_${Date.now()}_3`,
      text: "Beach erosion worsening at Juhu Beach, Mumbai. Local residents report 10 meter shoreline retreat in past month. Urgent action needed.",
      created_at: new Date(currentDate.getTime() - 9 * 60 * 60 * 1000).toISOString(), // 9 hours ago
      author: "JuhuResidents",
      location: "r/Mumbai",
      source: "reddit",
      url: "https://reddit.com/r/Mumbai/comments/test125",
      sentiment: "negative",
      urgency: "medium",
      hazard_type: "beach erosion",
      engagement: { upvotes: 98, comments: 67, score: 87 }
    },
    {
      id: `news_test_${Date.now()}_2`,
      text: "High tide alert for Goa: Tourist beaches at Calangute and Baga experiencing unusual water levels. Visitors advised to maintain safe distance.",
      created_at: new Date(currentDate.getTime() - 11 * 60 * 60 * 1000).toISOString(), // 11 hours ago
      author: "Goa News",
      location: "Goa",
      source: "news",
      url: "https://goanews.com/test-high-tide",
      sentiment: "neutral",
      urgency: "low",
      hazard_type: "high tide",
      engagement: { shares: 234, likes: 445, comments: 67 }
    }
  ];

  const analytics = {
    total_posts: testPosts.length,
    by_source: {
      reddit: testPosts.filter(p => p.source === 'reddit').length,
      news: testPosts.filter(p => p.source === 'news').length,
      government: testPosts.filter(p => p.source === 'government').length
    },
    by_urgency: {
      high: testPosts.filter(p => p.urgency === 'high').length,
      medium: testPosts.filter(p => p.urgency === 'medium').length,
      low: testPosts.filter(p => p.urgency === 'low').length
    },
    sentiment_analysis: {
      negative: testPosts.filter(p => p.sentiment === 'negative').length,
      neutral: testPosts.filter(p => p.sentiment === 'neutral').length,
      positive: testPosts.filter(p => p.sentiment === 'positive').length
    },
    trending_hazards: ['coastal flooding', 'cyclone', 'storm surge', 'rough seas', 'beach erosion'],
    coverage_areas: ['Mumbai', 'Kerala', 'Tamil Nadu', 'Odisha', 'West Bengal', 'Goa'],
    last_updated: currentDate.toISOString()
  };

  return NextResponse.json({
    success: true,
    data: {
      posts: testPosts,
      analytics,
      count: testPosts.length,
      message: 'Test data for social media monitoring demonstration',
      sources: ['Reddit (free)', 'News RSS (free)', 'Government APIs (free)'],
      cost: 'FREE - No API fees'
    }
  });
}
