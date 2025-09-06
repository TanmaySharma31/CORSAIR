
import { config } from 'dotenv';
config(); // Load environment variables from .env file

import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';

// This is your service account key. It's safe to use here because this code only runs on the server.
const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

let serviceAccount: admin.ServiceAccount | undefined;
if (serviceAccountString) {
    try {
      serviceAccount = JSON.parse(serviceAccountString);
    } catch (error) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Make sure it's a valid JSON object.", error);
      serviceAccount = undefined;
    }
} else {
    console.error("FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.");
}


// Initialize the Firebase Admin SDK if it hasn't been already
if (!admin.apps.length) {
  if (serviceAccount) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            storageBucket: 'auth-swapper.appspot.com', // Make sure this matches your bucket name
        });
        console.log("Firebase Admin SDK initialized successfully.");
    } catch(error) {
        console.error("Firebase Admin SDK initialization error:", error);
    }
  } else {
    console.error("Could not initialize Firebase Admin SDK because service account credentials are missing or invalid.");
  }
}

const db = admin.apps.length ? admin.firestore() : null;
const storage = admin.apps.length ? admin.storage() : null;

export async function POST(req: NextRequest) {
  // --- Pre-flight Checks inside the handler ---
  if (!admin.apps.length || !db || !storage) {
    const errorMessage = "Firebase server credentials are not configured correctly. Check environment variables and server logs.";
    console.error("API Error:", errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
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
