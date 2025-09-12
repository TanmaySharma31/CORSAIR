const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc, addDoc, Timestamp, query } = require('firebase/firestore');

// Firebase configuration (using the same config as your app)
const firebaseConfig = {
  apiKey: "AIzaSyAGI9zU3kl7KxpwYC7_XVCZs-ZRZGE39GU",
  authDomain: "auth-swapper.firebaseapp.com",
  projectId: "auth-swapper",
  storageBucket: "auth-swapper.firebasestorage.app",
  messagingSenderId: "324100305063",
  appId: "1:324100305063:web:d2c69503b6e68b3b3f3e02",
  measurementId: "G-FT0HQCBHKT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function cleanAllAlerts() {
  try {
    console.log('🧹 Cleaning all emergency alerts from database...');
    
    // Get ALL alerts (not just active ones)
    const alertsQuery = query(collection(db, 'emergencyAlerts'));
    const querySnapshot = await getDocs(alertsQuery);
    
    if (querySnapshot.empty) {
      console.log('✅ No alerts found in database.');
      return;
    }
    
    console.log(`📋 Found ${querySnapshot.size} alert(s). Removing them...`);
    
    // Delete each alert
    const deletePromises = [];
    querySnapshot.forEach((alertDoc) => {
      const alertData = alertDoc.data();
      console.log(`🗑️  Deleting alert: ${alertData.title || 'Untitled'} (ID: ${alertDoc.id})`);
      deletePromises.push(deleteDoc(doc(db, 'emergencyAlerts', alertDoc.id)));
    });
    
    // Wait for all deletions to complete
    await Promise.all(deletePromises);
    
    console.log('✅ Successfully removed all alerts from database!');
    
  } catch (error) {
    console.error('❌ Error removing alerts:', error);
    throw error;
  }
}

async function createTestAlerts() {
  try {
    console.log('🏗️  Creating test alerts in Firebase database...');
    
    const testAlerts = [
      {
        id: `alert_test_${Date.now()}_1`,
        title: 'High Tide Warning',
        message: 'Extreme high tide expected in coastal areas. Please exercise caution near waterfront.',
        alertType: 'warning',
        severity: 'HIGH',
        location: {
          lat: -33.8688,
          lng: 151.2093
        },
        radius: 15000, // 15km in meters
        duration: 24,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 24 * 60 * 60 * 1000)), // 24 hours from now
        issuedBy: 'test@analyst.com',
        issuedAt: Timestamp.now(),
        active: true,
        dismissedBy: []
      },
      {
        id: `alert_test_${Date.now()}_2`,
        title: 'Rip Current Alert',
        message: 'Dangerous rip currents detected. Swimming not recommended.',
        alertType: 'danger',
        severity: 'CRITICAL',
        location: {
          lat: -33.8706,
          lng: 151.2104
        },
        radius: 10000, // 10km in meters
        duration: 12,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 12 * 60 * 60 * 1000)), // 12 hours from now
        issuedBy: 'test@analyst.com',
        issuedAt: Timestamp.now(),
        active: true,
        dismissedBy: []
      },
      {
        id: `alert_test_${Date.now()}_3`,
        title: 'Beach Closure Notice',
        message: 'Beach temporarily closed due to marine debris. Alternative locations available.',
        alertType: 'info',
        severity: 'MEDIUM',
        location: {
          lat: -33.8720,
          lng: 151.2118
        },
        radius: 5000, // 5km in meters
        duration: 6,
        expiresAt: Timestamp.fromDate(new Date(Date.now() + 6 * 60 * 60 * 1000)), // 6 hours from now
        issuedBy: 'test@analyst.com',
        issuedAt: Timestamp.now(),
        active: true,
        dismissedBy: []
      }
    ];
    
    // Add each test alert to Firebase
    const addPromises = testAlerts.map(async (alertData) => {
      const docRef = await addDoc(collection(db, 'emergencyAlerts'), alertData);
      console.log(`✅ Created test alert: "${alertData.title}" with ID: ${docRef.id}`);
      return docRef;
    });
    
    await Promise.all(addPromises);
    
    console.log('🎯 Successfully created test alerts in Firebase database!');
    console.log('📱 These alerts should now appear in your analyst dashboard.');
    
  } catch (error) {
    console.error('❌ Error creating test alerts:', error);
    throw error;
  }
}

async function verifyAlertsInDatabase() {
  try {
    console.log('🔍 Verifying alerts in database...');
    
    const alertsQuery = query(collection(db, 'emergencyAlerts'));
    const querySnapshot = await getDocs(alertsQuery);
    
    console.log(`📊 Total alerts in database: ${querySnapshot.size}`);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`  📋 Alert: "${data.title}" | Active: ${data.active} | ID: ${doc.id}`);
    });
    
  } catch (error) {
    console.error('❌ Error verifying alerts:', error);
  }
}

// Main execution
async function main() {
  try {
    console.log('🚀 Starting alert database management...\n');
    
    // Step 1: Clean all existing alerts
    await cleanAllAlerts();
    console.log('');
    
    // Step 2: Create test alerts
    await createTestAlerts();
    console.log('');
    
    // Step 3: Verify what's in the database
    await verifyAlertsInDatabase();
    console.log('');
    
    console.log('✅ Alert database management completed successfully!');
    console.log('🔗 You can now test the "End Alert" functionality in your analyst dashboard.');
    
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

// Run the management script
main().then(() => {
  console.log('🎯 Process completed.');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Process failed:', error);
  process.exit(1);
});
