// Debug script to check what reports exist in the database

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDhd6DECFPFHBNhFOAmI8JpVCUyPZGqVho",
  authDomain: "auth-swapper.firebaseapp.com",
  projectId: "auth-swapper",
  storageBucket: "auth-swapper.appspot.com",
  messagingSenderId: "820264801334",
  appId: "1:820264801334:web:3b8b54797a8cc43d3bb85e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkReports() {
  try {
    console.log('🔍 Checking reports in database...\n');
    
    // Check all reports
    const allReportsQuery = collection(db, 'reports');
    const allReportsSnapshot = await getDocs(allReportsQuery);
    console.log(`📊 Total reports in database: ${allReportsSnapshot.size}`);
    
    // Check approved reports
    const approvedQuery = query(collection(db, 'reports'), where('status', '==', 'approved'));
    const approvedSnapshot = await getDocs(approvedQuery);
    console.log(`✅ Approved reports: ${approvedSnapshot.size}`);
    
    // Check approved reports with photos
    let approvedWithPhotos = 0;
    let approvedWithoutPhotos = 0;
    let approvedWithoutAlerts = 0;
    let approvedWithAlerts = 0;
    
    approvedSnapshot.forEach((doc) => {
      const data = doc.data();
      
      if (data.photoUrl) {
        approvedWithPhotos++;
      } else {
        approvedWithoutPhotos++;
      }
      
      if (data.alertIssued) {
        approvedWithAlerts++;
      } else {
        approvedWithoutAlerts++;
      }
      
      console.log(`\n📄 Report ${doc.id}:`);
      console.log(`   Event Type: ${data.eventType || 'N/A'}`);
      console.log(`   Has Photo: ${data.photoUrl ? '✅' : '❌'}`);
      console.log(`   Has Location: ${data.location ? '✅' : '❌'}`);
      console.log(`   Alert Issued: ${data.alertIssued ? '✅' : '❌'}`);
      console.log(`   Severity: ${data.severity || 'N/A'}`);
      console.log(`   Photo URL: ${data.photoUrl || 'N/A'}`);
    });
    
    console.log('\n📈 Summary:');
    console.log(`   Approved reports with photos: ${approvedWithPhotos}`);
    console.log(`   Approved reports without photos: ${approvedWithoutPhotos}`);
    console.log(`   Reports WITHOUT alerts (should show Issue Alert button): ${approvedWithoutAlerts}`);
    console.log(`   Reports WITH alerts (should show "Alert issued" text): ${approvedWithAlerts}`);
    
    if (approvedWithPhotos === 0) {
      console.log('\n⚠️  No approved reports with photos found!');
      console.log('   This is why the Issue Alert buttons are not showing.');
      console.log('   The analyst dashboard only shows reports with photos.');
    } else if (approvedWithoutAlerts === 0) {
      console.log('\n⚠️  All approved reports already have alerts issued!');
      console.log('   This is why you see "Alert issued" text instead of buttons.');
    } else {
      console.log('\n✅ Reports look good - Issue Alert buttons should be visible!');
    }
    
  } catch (error) {
    console.error('❌ Error checking reports:', error);
  }
}

checkReports();
