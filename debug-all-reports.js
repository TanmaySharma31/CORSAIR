// Debug script to check all reports in the database and their status
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, orderBy } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBKDCz78kJ5nDcfCW9JGxlCs6yC4ieT7M8",
  authDomain: "auth-swapper.firebaseapp.com",
  projectId: "auth-swapper",
  storageBucket: "auth-swapper.firebasestorage.app",
  messagingSenderId: "51956206240",
  appId: "1:51956206240:web:a58a127864ff743c4317c5"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkAllReports() {
  console.log('🔍 Checking all reports in the database...\n');
  
  try {
    const reportsRef = collection(db, 'reports');
    const q = query(reportsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.log('❌ No reports found in the database');
      return;
    }
    
    console.log(`📊 Found ${snapshot.size} reports:\n`);
    
    let pendingCount = 0;
    let approvedCount = 0;
    let rejectedCount = 0;
    let otherCount = 0;
    
    snapshot.forEach((doc, index) => {
      const data = doc.data();
      const createdAt = data.createdAt ? 
        (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt.seconds * 1000)) : 
        'Unknown';
      
      console.log(`📄 Report ${index + 1} (ID: ${doc.id}):`);
      console.log(`   Status: ${data.status || 'undefined'}`);
      console.log(`   Event Type: ${data.eventType || 'undefined'}`);
      console.log(`   Created: ${createdAt}`);
      console.log(`   Has Photo: ${data.photoUrl ? '✅' : '❌'}`);
      console.log(`   User ID: ${data.userId || 'undefined'}`);
      console.log(`   Photo URL: ${data.photoUrl || 'None'}`);
      
      // Count by status
      switch(data.status) {
        case 'new':
        case 'under_review':
          pendingCount++;
          break;
        case 'approved':
          approvedCount++;
          break;
        case 'rejected':
          rejectedCount++;
          break;
        default:
          otherCount++;
      }
      
      // Check if this report should show approve/reject buttons
      const shouldShowButtons = (data.status === 'new' || data.status === 'under_review');
      console.log(`   Should show approve/reject buttons: ${shouldShowButtons ? '✅ YES' : '❌ NO'}`);
      
      // Check if it's within last 2 days (dashboard filter)
      if (createdAt !== 'Unknown') {
        const now = new Date();
        const reportDate = new Date(createdAt);
        const daysDiff = (now - reportDate) / (1000 * 60 * 60 * 24);
        const withinLast2Days = daysDiff <= 2;
        console.log(`   Within last 2 days: ${withinLast2Days ? '✅ YES' : '❌ NO'} (${daysDiff.toFixed(1)} days old)`);
      }
      
      console.log('');
    });
    
    console.log('📈 Summary:');
    console.log(`   Pending (new/under_review): ${pendingCount}`);
    console.log(`   Approved: ${approvedCount}`);
    console.log(`   Rejected: ${rejectedCount}`);
    console.log(`   Other status: ${otherCount}`);
    
    console.log('\n🔧 Troubleshooting:');
    if (pendingCount === 0) {
      console.log('❌ No pending reports found! This is why approve/reject buttons don\'t show.');
      console.log('   Reports need status "new" or "under_review" to show buttons.');
    } else {
      console.log(`✅ Found ${pendingCount} pending reports that should show buttons.`);
    }
    
  } catch (error) {
    console.error('❌ Error checking reports:', error);
  }
}

checkAllReports();
