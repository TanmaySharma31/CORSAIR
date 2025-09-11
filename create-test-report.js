// Test script to create approved reports for analyst dashboard testing

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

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

async function createTestReport() {
  try {
    console.log('Creating test approved report for analyst dashboard...');
    
    // Test report data with photo URL
    const testReport = {
      eventType: 'Coastal Erosion',
      description: 'Significant coastal erosion observed near the shoreline. Beach width has reduced by approximately 3 meters. Immediate attention required to prevent further damage to nearby infrastructure.',
      location: {
        lat: 30.2588,  // Dehradun coordinates (close to user for testing)
        lng: 78.0572
      },
      photoUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400', // Sample coastal image
      status: 'approved',
      severity: 'high',
      createdAt: Timestamp.now(),
      approvedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      userName: 'Test Reporter',
      userEmail: 'reporter@test.com',
      reporterLocation: 'Coastal Area, Dehradun',
      alertIssued: false, // Important: No alert issued yet
      approvedBy: 'admin@corsair.gov.in'
    };

    const docRef = await addDoc(collection(db, 'reports'), testReport);
    
    console.log('✅ Test report created successfully!');
    console.log('Document ID:', docRef.id);
    console.log('Report details:', testReport);
    console.log('\nThis report should now appear in the Analyst Dashboard with:');
    console.log('1. Photo displayed on the left');
    console.log('2. Report details in the middle');
    console.log('3. Orange "Issue Alert" button on the right');
    console.log('\nRefresh your analyst dashboard to see the report!');
    
  } catch (error) {
    console.error('❌ Error creating test report:', error);
  }
}

createTestReport();
