const admin = require('firebase-admin');

// Initialize Firebase Admin with service account
const serviceAccount = {
  "type": "service_account",
  "project_id": "auth-swapper",
  "private_key_id": "c04fb83c2fba65ac3f63cd79f9cee8ac71a1ae36",
  "private_key": "-----BEGIN PRIVATE KEY-----\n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\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-2r9e6@auth-swapper.iam.gserviceaccount.com",
  "client_id": "111344577985636842781",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs/firebase-adminsdk-2r9e6%40auth-swapper.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
};

try {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: 'auth-swapper'
    });
  }

  const db = admin.firestore();
  
  async function testConnection() {
    try {
      console.log('🔥 Testing Firebase connection...');
      
      // Test basic connection
      const testDoc = await db.collection('test').doc('connection-test').get();
      console.log('✅ Firebase connection successful');
      
      // Check collections
      const collections = ['reports', 'users', 'notifications', 'emergencyAlerts'];
      
      for (const collectionName of collections) {
        try {
          const snapshot = await db.collection(collectionName).limit(1).get();
          console.log(`✅ Collection '${collectionName}' accessible (${snapshot.size} docs)`);
        } catch (error) {
          console.log(`❌ Collection '${collectionName}' error:`, error.message);
        }
      }
      
      // Test document creation
      const testData = {
        test: true,
        timestamp: admin.firestore.Timestamp.now(),
        message: 'Connection test successful'
      };
      
      await db.collection('test').doc('connection-test').set(testData);
      console.log('✅ Document write successful');
      
      // Clean up test document
      await db.collection('test').doc('connection-test').delete();
      console.log('✅ Document delete successful');
      
      console.log('🎉 All Firebase tests passed!');
      
    } catch (error) {
      console.error('❌ Firebase test failed:', error);
      console.error('Error details:', error.message);
    }
  }
  
  testConnection();
  
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
}
