const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc, query, where } = require('firebase/firestore');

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

async function removeAllActiveAlerts() {
  try {
    console.log('🔍 Searching for active alerts...');
    
    // Query for all active alerts
    const alertsQuery = query(
      collection(db, 'emergencyAlerts'),
      where('active', '==', true)
    );
    
    const querySnapshot = await getDocs(alertsQuery);
    
    if (querySnapshot.empty) {
      console.log('✅ No active alerts found.');
      return;
    }
    
    console.log(`📋 Found ${querySnapshot.size} active alert(s). Removing them...`);
    
    // Delete each active alert
    const deletePromises = [];
    querySnapshot.forEach((alertDoc) => {
      const alertData = alertDoc.data();
      console.log(`🗑️  Deleting alert: ${alertData.title || 'Untitled'} (ID: ${alertDoc.id})`);
      deletePromises.push(deleteDoc(doc(db, 'emergencyAlerts', alertDoc.id)));
    });
    
    // Wait for all deletions to complete
    await Promise.all(deletePromises);
    
    console.log('✅ Successfully removed all active alerts!');
    
    // Verify deletion
    const verifyQuery = query(
      collection(db, 'emergencyAlerts'),
      where('active', '==', true)
    );
    const verifySnapshot = await getDocs(verifyQuery);
    
    if (verifySnapshot.empty) {
      console.log('✅ Verification: No active alerts remain in the database.');
    } else {
      console.log(`⚠️  Warning: ${verifySnapshot.size} active alert(s) still exist.`);
    }
    
  } catch (error) {
    console.error('❌ Error removing active alerts:', error);
    
    if (error.code === 'permission-denied') {
      console.error('❌ Permission denied. Make sure your Firebase rules allow deletion of emergency alerts.');
    } else if (error.code === 'unavailable') {
      console.error('❌ Firebase service is temporarily unavailable. Please try again later.');
    }
  }
}

// Run the cleanup
removeAllActiveAlerts().then(() => {
  console.log('🎯 Alert cleanup process completed.');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
