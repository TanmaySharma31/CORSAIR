const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query } = require('firebase/firestore');

// Firebase configuration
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

async function checkAlertsInDatabase() {
  try {
    console.log('🔍 Checking alerts in Firebase database...\n');
    
    const alertsQuery = query(collection(db, 'emergencyAlerts'));
    const querySnapshot = await getDocs(alertsQuery);
    
    console.log(`📊 Total alerts found: ${querySnapshot.size}\n`);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`📋 Document Details:`);
      console.log(`   🆔 Firebase Doc ID: "${doc.id}"`);
      console.log(`   📝 Title: "${data.title}"`);
      console.log(`   🔧 Custom ID field: "${data.id}"`);
      console.log(`   ✅ Active: ${data.active}`);
      console.log(`   👤 Issued By: ${data.issuedBy}`);
      console.log(`   ⏰ Issued At: ${data.issuedAt?.toDate?.() || 'N/A'}`);
      console.log('   ───────────────────────────────\n');
    });
    
  } catch (error) {
    console.error('❌ Error checking alerts:', error);
  }
}

// Run the check
checkAlertsInDatabase().then(() => {
  console.log('🎯 Database check completed.');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Process failed:', error);
  process.exit(1);
});
