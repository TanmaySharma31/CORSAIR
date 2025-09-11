const admin = require('firebase-admin');

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: 'corsair-75ae4'
  });
}

const db = admin.firestore();

async function createTestAlert() {
  try {
    console.log('Creating test emergency alert for testing alert management...');
    
    // Test alert data - using coordinates near Dehradun
    const testAlert = {
      title: 'Test Warning Alert - Heavy Rainfall',
      message: 'This is a test alert for heavy rainfall warning. Exercise caution in low-lying areas. This alert can be ended by the issuing analyst.',
      severity: 'HIGH',
      location: {
        lat: 30.2588,  // Dehradun coordinates
        lng: 78.0572
      },
      radius: 5000, // 5km radius in meters
      issuedBy: 'test-analyst@corsair.gov.in',
      issuedAt: admin.firestore.Timestamp.now(),
      active: true,
      dismissedBy: [],
      alertType: 'warning'
    };

    const docRef = await db.collection('emergencyAlerts').add(testAlert);
    
    console.log('✅ Test alert created successfully!');
    console.log('Document ID:', docRef.id);
    console.log('Alert details:', testAlert);
    console.log('\nThis alert should:');
    console.log('1. Appear in the Analyst Dashboard under "Your Active Alerts"');
    console.log('2. Show "View Map" and "End Alert" buttons');
    console.log('3. Display a 5km circular zone on the live map when viewed');
    console.log('4. Be removable by clicking "End Alert"');
    console.log('\nAlert Location: Dehradun (30.2588, 78.0572)');
    console.log('Radius: 5km');
    
  } catch (error) {
    console.error('❌ Error creating test alert:', error);
  }
}

async function cleanupTestAlerts() {
  try {
    console.log('Cleaning up test alerts...');
    
    const alertsRef = db.collection('emergencyAlerts');
    const q = alertsRef.where('issuedBy', '==', 'test-analyst@corsair.gov.in');
    const snapshot = await q.get();
    
    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log(`✅ Cleaned up ${snapshot.docs.length} test alerts`);
    
  } catch (error) {
    console.error('❌ Error cleaning up test alerts:', error);
  }
}

// Check command line arguments
const command = process.argv[2];

if (command === 'create') {
  createTestAlert();
} else if (command === 'cleanup') {
  cleanupTestAlerts();
} else {
  console.log('Usage:');
  console.log('  node test-alert-management.js create   - Create test alert');
  console.log('  node test-alert-management.js cleanup  - Remove test alerts');
}
