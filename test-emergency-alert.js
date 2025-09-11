const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');

// Firebase configuration (same as in your app)
const firebaseConfig = {
  apiKey: "AIzaSyC2wAcR3Kd9OHQxF1U8NnxDZy0GQf4XFaA",
  authDomain: "auth-swapper.firebaseapp.com",
  projectId: "auth-swapper",
  storageBucket: "auth-swapper.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef1234567890"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function createTestEmergencyAlert() {
  try {
    console.log('Creating test emergency alert...');
    
    // Test emergency alert data - using Dehradun, Bidholi location
    const testAlert = {
      id: `test_emergency_${Date.now()}`,
      title: 'Flood Warning - Dehradun Area',
      message: 'Heavy rainfall alert for Dehradun, Bidholi area. Risk of flash floods in low-lying areas. Residents advised to stay alert and avoid waterlogged areas. This is a test alert that can be managed by analysts.',
      severity: 'HIGH',
      location: {
        lat: 30.2588,  // Dehradun, Bidholi coordinates
        lng: 78.0572
      },
      radius: 8000, // 8km radius in meters for circular zone display
      issuedBy: 'analyst@corsair.gov.in',
      issuedAt: Timestamp.now(),
      active: true,
      dismissedBy: [],
      alertType: 'warning'
    };

    const docRef = await addDoc(collection(db, 'emergencyAlerts'), testAlert);
    console.log('✅ Test emergency alert created successfully!');
    console.log('Document ID:', docRef.id);
    console.log('Alert details:', testAlert);
    console.log('\nFeatures to test:');
    console.log('1. Check analyst dashboard - should show in "Your Active Alerts" section');
    console.log('2. Click "View Map" to see 8km circular alert zone');
    console.log('3. Click "End Alert" to deactivate the alert');
    console.log('4. Alert should appear to residents within 8km radius');
    console.log(`\nAlert Location: Dehradun (${testAlert.location.lat}, ${testAlert.location.lng})`);
    console.log(`Radius: ${testAlert.radius / 1000}km`);
    console.log(`Dashboard: http://localhost:3000/dashboard`);
    
  } catch (error) {
    console.error('❌ Error creating test emergency alert:', error);
  }
}

createTestEmergencyAlert();
