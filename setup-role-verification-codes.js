const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc } = require('firebase/firestore');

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

async function setupRoleVerificationCodes() {
  try {
    // Set up verification codes for different roles
    const codes = {
      official: 'OFFICIAL2025',
      analyst: 'ANALYST2025'
    };

    // Store codes in Firestore
    await setDoc(doc(db, 'system', 'role-verification-codes'), {
      official: codes.official,
      analyst: codes.analyst,
      createdAt: new Date(),
      description: 'Verification codes for restricted role signups'
    });

    console.log('✅ Role verification codes set up successfully!');
    console.log('📋 Verification Codes:');
    console.log(`   Official Code: ${codes.official}`);
    console.log(`   Analyst Code:  ${codes.analyst}`);
    console.log('');
    console.log('🔒 These codes are now required for Official and Analyst signups');
    
  } catch (error) {
    console.error('❌ Error setting up verification codes:', error);
  }
}

setupRoleVerificationCodes();
