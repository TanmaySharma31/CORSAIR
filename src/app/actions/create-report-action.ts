
'use server';

import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';

// Define the input type for our action
interface CreateReportInput {
    userId: string;
    eventType: string;
    description: string;
    location: { lat: number; lng: number };
    photoDataUri: string;
}

// Ensure Firebase Admin is initialized
// This pattern prevents re-initializing the app on every hot-reload
if (!admin.apps.length) {
    try {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            storageBucket: 'auth-swapper.appspot.com',
        });
    } catch (error) {
        console.error("Failed to initialize Firebase Admin SDK:", error);
        // We will throw an error here to be caught by the main function
        // This prevents the action from proceeding with an uninitialized app
    }
}


export async function createReport(input: CreateReportInput) {
    const { userId, eventType, description, location, photoDataUri } = input;
    
    // Check for Firebase Admin SDK initialization
    if (!admin.apps.length) {
        return { success: false, error: "Firebase Admin not initialized. Check server logs." };
    }
    
    const db = admin.firestore();
    const storage = admin.storage();

    try {
        // 1. Upload image to Firebase Storage
        const bucket = storage.bucket();

        const matches = photoDataUri.match(/^data:(.+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            return { success: false, error: 'Invalid photo data URI format.' };
        }
        const mimeType = matches[1];
        const base64Data = matches[2];
        const buffer = Buffer.from(base64Data, 'base64');
        const fileName = `reports/${uuidv4()}.jpg`;
        const file = bucket.file(fileName);

        await file.save(buffer, {
            metadata: { contentType: mimeType },
        });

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

        return { success: true, photoUrl };

    } catch (error: any) {
        console.error('Error in createReport server action:', error);
        return { success: false, error: error.message || 'An unexpected server error occurred.' };
    }
}
