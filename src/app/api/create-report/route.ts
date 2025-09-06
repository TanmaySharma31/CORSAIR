
import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';

// This is your service account key. It's safe to use here because this code only runs on the server.
// IMPORTANT: You must generate your own service account key in the Firebase console
// and set it as an environment variable.
// Go to Project Settings -> Service accounts -> Generate new private key
// Then create a .env.local file in your project root and add:
// FIREBASE_SERVICE_ACCOUNT_KEY=...
const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

// --- Robust Initialization ---

// Check if the service account key is present
if (!serviceAccountString) {
  // This check runs when the file is loaded, but we'll also check inside the POST handler
  // to ensure we always provide a JSON response.
  console.error("FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.");
}

let serviceAccount;
try {
  // Try to parse the service account key
  if (serviceAccountString) {
    serviceAccount = JSON.parse(serviceAccountString);
  }
} catch (error) {
  console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Make sure it's a valid JSON object.", error);
  // Set serviceAccount to undefined so the initialization check fails gracefully
  serviceAccount = undefined;
}


// Initialize the Firebase Admin SDK if it hasn't been already
if (!admin.apps.length) {
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: 'auth-swapper.appspot.com', // Make sure this matches your bucket name
    });
  }
}

const db = admin.apps.length ? admin.firestore() : null;
const storage = admin.apps.length ? admin.storage() : null;

export async function POST(req: NextRequest) {
  // --- Pre-flight Checks inside the handler ---
  if (!serviceAccount) {
    const errorMessage = "Firebase server credentials are not configured correctly. Check environment variables.";
     return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
   if (!db || !storage) {
    return NextResponse.json({ success: false, error: "Firebase Admin SDK not initialized." }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { userId, eventType, description, location, photoDataUri } = body;

    if (!userId || !eventType || !description || !location || !photoDataUri) {
      return NextResponse.json({ success: false, error: 'Missing required fields.' }, { status: 400 });
    }

    // 1. Upload image to Firebase Storage from the server using the Admin SDK
    const bucket = storage.bucket();
    // Extract mime type and base64 data
    const matches = photoDataUri.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return NextResponse.json({ success: false, error: 'Invalid photo data URI format.' }, { status: 400 });
    }
    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');
    const fileName = `reports/${uuidv4()}.jpg`; // Example file path
    const file = bucket.file(fileName);

    await file.save(buffer, {
      metadata: {
        contentType: mimeType,
      },
    });

    // Make the file public so it can be viewed in the app
    await file.makePublic();
    const photoUrl = file.publicUrl();

    // 2. Save report to Firestore
    await db.collection('reports').add({
      userId,
      eventType,
      description,
      location,
      photoUrl,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'new',
    });

    return NextResponse.json({ success: true, photoUrl });

  } catch (error: any) {
    console.error('Error in create-report API route:', error);
    // Provide a more specific error message if available
    const errorMessage = error.message || 'An unexpected error occurred on the server.';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
