// Test the safe update functionality
import { safeUpdateAlert, alertExists } from './src/lib/firestore-utils.js';

async function testSafeUpdate() {
  console.log('🧪 Testing safe update functionality...');
  
  // Test with a non-existent alert ID (like the one in the error)
  const fakeAlertId = 'emergency_1757600721281';
  
  console.log(`📋 Testing update on non-existent alert: ${fakeAlertId}`);
  
  try {
    // This should return false and not throw an error
    const success = await safeUpdateAlert(fakeAlertId, {
      active: false,
      endedAt: new Date(),
      endedBy: 'test@example.com'
    });
    
    console.log(`✅ Safe update result: ${success}`);
    console.log('✅ No error thrown - safe update is working correctly');
    
    // Also test exists check
    const exists = await alertExists(fakeAlertId);
    console.log(`📊 Alert exists check: ${exists}`);
    
  } catch (error) {
    console.error('❌ Safe update failed:', error);
  }
}

// Run the test
testSafeUpdate();
