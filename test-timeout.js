// Test script to verify 7-second timeout with fake data
console.log('🧪 Testing social media monitoring 7-second timeout...');

async function testSocialMediaTimeout() {
  const startTime = Date.now();
  
  try {
    console.log('⏱️  Starting social media monitoring request...');
    
    const response = await fetch('http://localhost:9002/api/social-media/monitor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        keywords: ['tsunami', 'flooding', 'coastal erosion'] 
      })
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏰ Request completed in ${duration}ms`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Response received:');
      console.log(`📊 Success: ${data.success}`);
      console.log(`💬 Message: ${data.message}`);
      console.log(`📈 Posts found: ${data.data?.posts?.length || 0}`);
      console.log(`🔍 Timeout used: ${data.data?.timeout_used || false}`);
      console.log(`⏱️  Collection time: ${data.data?.collection_time || 'unknown'}`);
      
      if (data.data?.posts?.length > 0) {
        console.log('\n📋 Sample posts:');
        data.data.posts.slice(0, 2).forEach((post, index) => {
          console.log(`  ${index + 1}. ${post.text.substring(0, 100)}...`);
          console.log(`     Source: ${post.source}, Urgency: ${post.urgency}`);
          console.log(`     Created: ${post.created_at}`);
        });
      }
      
      if (duration <= 8000) {
        console.log('✅ Timeout working correctly (≤ 7 seconds + buffer)');
      } else {
        console.log('⚠️  Timeout may not be working properly');
      }
    } else {
      console.log('❌ Request failed:', response.status);
    }
    
  } catch (error) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    console.log(`❌ Error after ${duration}ms:`, error.message);
  }
}

// Test the data endpoint too
async function testDataEndpoint() {
  console.log('\n🧪 Testing data endpoint timeout...');
  const startTime = Date.now();
  
  try {
    const response = await fetch('http://localhost:9002/api/social-media/data');
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏰ Data request completed in ${duration}ms`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Data endpoint response:');
      console.log(`📊 Success: ${data.success}`);
      console.log(`💬 Message: ${data.message}`);
      console.log(`📈 Posts: ${data.data?.count || 0}`);
    }
    
  } catch (error) {
    console.log('❌ Data endpoint error:', error.message);
  }
}

// Run tests
testSocialMediaTimeout().then(() => {
  return testDataEndpoint();
}).then(() => {
  console.log('\n🎉 Timeout testing completed!');
});
