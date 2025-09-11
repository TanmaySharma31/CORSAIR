const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, deleteDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDx_9KbGVnkNvXJT9igneK9jvFnYiV_SDE",
  authDomain: "corsair-new.firebaseapp.com",
  projectId: "corsair-new",
  storageBucket: "corsair-new.firebasestorage.app",
  messagingSenderId: "507701905901",
  appId: "1:507701905901:web:d42c3ea3c2a77bbbe8be8f",
  measurementId: "G-JSHMX13JMV"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function cleanupEmergencyAlerts() {
  try {
    console.log('🔍 Checking emergency alerts collection...');
    
    const alertsRef = collection(db, 'emergencyAlerts');
    const alertsSnapshot = await getDocs(alertsRef);
    
    console.log(`📊 Found ${alertsSnapshot.size} emergency alert documents`);
    
    if (alertsSnapshot.empty) {
      console.log('✅ No emergency alerts found - collection is clean');
      return;
    }
    
    let activeAlerts = 0;
    let inactiveAlerts = 0;
    let invalidAlerts = 0;
    
    alertsSnapshot.forEach(async (docSnap) => {
      const data = docSnap.data();
      console.log(`📋 Alert ${docSnap.id}:`, {
        active: data.active,
        severity: data.severity,
        issuer: data.issuer,
        createdAt: data.createdAt?.toDate?.() || 'Invalid date'
      });
      
      if (data.active === true) {
        activeAlerts++;
      } else if (data.active === false) {
        inactiveAlerts++;
      } else {
        invalidAlerts++;
        console.log(`⚠️  Alert ${docSnap.id} has invalid active status:`, data.active);
      }
    });
    
    console.log('\n📈 Summary:');
    console.log(`   Active alerts: ${activeAlerts}`);
    console.log(`   Inactive alerts: ${inactiveAlerts}`);
    console.log(`   Invalid alerts: ${invalidAlerts}`);
    
    if (invalidAlerts > 0) {
      console.log('\n🔧 Consider cleaning up invalid alerts manually if needed');
    }
    
  } catch (error) {
    console.error('❌ Error checking emergency alerts:', error);
  }
}

cleanupEmergencyAlerts();
