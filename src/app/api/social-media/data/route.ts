import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const maxResults = limitParam ? parseInt(limitParam) : 20;

    // Get recent social media posts
    const postsQuery = query(
      collection(db, 'social_media_posts'),
      orderBy('processed_at', 'desc'),
      limit(maxResults)
    );
    
    const postsSnapshot = await getDocs(postsQuery);
    const posts = postsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Get analytics
    const analyticsDoc = await getDoc(doc(db, 'social_media_analytics', 'latest'));
    const analytics = analyticsDoc.exists() ? analyticsDoc.data() : null;

    // If no data is available, fallback to test data for demonstration
    if (posts.length === 0 && !analytics) {
      const testDataResponse = await fetch(`${request.nextUrl.origin}/api/social-media/test-data`);
      if (testDataResponse.ok) {
        const testData = await testDataResponse.json();
        return NextResponse.json({
          success: true,
          data: testData.data,
          message: 'Using test data - configure Python service for real social media monitoring'
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        posts,
        analytics,
        count: posts.length
      }
    });

  } catch (error) {
    console.error('Error fetching social media data:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch social media data',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
