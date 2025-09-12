// Test script to create some pending reports for testing approve/reject functionality
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDmFWwSAYpevHE7g6fJVNi4QSDJd6e_XQk",
  authDomain: "auth-swapper.firebaseapp.com",
  projectId: "auth-swapper",
  storageBucket: "auth-swapper.firebasestorage.app",
  messagingSenderId: "889325058899",
  appId: "1:889325058899:web:f6d86ed7d72a885d3b6f98"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function createPendingReports() {
  console.log('🧪 Creating test pending reports...');
  
  const testReports = [
    {
      location: { lat: 25.2048, lng: 55.2708 }, // Dubai Marina
      eventType: 'coastal_flooding',
      description: 'Minor flooding observed along Dubai Marina after this morning\'s high tide. Need official verification.',
      severity: 'medium',
      status: 'new', // This will show approve/reject buttons
      reporterName: 'John Smith',
      reporterEmail: 'john@example.com',
      userId: 'test-user-pending-1',
      createdAt: Timestamp.fromDate(new Date(Date.now() - 2 * 60 * 60 * 1000)), // 2 hours ago
      photoUrl: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=500&h=300'
    },
    {
      location: { lat: 25.1972, lng: 55.2744 }, // JBR Beach
      eventType: 'beach_erosion',
      description: 'Possible beach erosion at JBR Beach. Sand levels appear lower than usual. Requires official assessment.',
      severity: 'low',
      status: 'under_review', // This will show approve/reject buttons
      reporterName: 'Maria Garcia',
      reporterEmail: 'maria@example.com',
      userId: 'test-user-pending-2',
      createdAt: Timestamp.fromDate(new Date(Date.now() - 4 * 60 * 60 * 1000)), // 4 hours ago
      photoUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&h=300'
    },
    {
      location: { lat: 25.2867, lng: 55.3117 }, // Dubai Creek
      eventType: 'marine_pollution',
      description: 'Suspicious discoloration in Dubai Creek water. Could be pollution or natural algae. Need expert review.',
      severity: 'high',
      status: 'new', // This will show approve/reject buttons
      reporterName: 'Ahmed Abdullah',
      reporterEmail: 'ahmed.abdullah@example.com',
      userId: 'test-user-pending-3',
      createdAt: Timestamp.fromDate(new Date(Date.now() - 1 * 60 * 60 * 1000)), // 1 hour ago
      photoUrl: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=500&h=300'
    }
  ];

  try {
    for (const report of testReports) {
      const docRef = await addDoc(collection(db, 'reports'), report);
      console.log(`✅ Created pending report: ${docRef.id} - ${report.eventType} (Status: ${report.status})`);
    }
    
    console.log(`\n🎉 Successfully created ${testReports.length} test pending reports!`);
    console.log('🔄 These reports have status "new" and "under_review"');
    console.log('👀 You should now see APPROVE/REJECT buttons in the official dashboard');
    console.log('📸 Each report includes a photo for testing overlay buttons');
    
  } catch (error) {
    console.error('❌ Error creating test reports:', error);
  }
}

createPendingReports();
