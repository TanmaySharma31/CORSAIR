
'use server';

import { v4 as uuidv4 } from 'uuid';

// Define the input type for our action
interface CreateReportInput {
    userId: string;
    eventType: string;
    description: string;
    location: { lat: number; lng: number };
    photoDataUri: string;
}

// Initialize Firebase Admin SDK with better error handling
async function getFirebaseAdmin() {
    const { initializeApp, getApps, cert } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    const { getStorage } = await import('firebase-admin/storage');
    
    // Check if app is already initialized
    if (getApps().length === 0) {
        try {
            if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
                throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set');
            }
            
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            
            initializeApp({
                credential: cert(serviceAccount),
                storageBucket: 'auth-swapper.firebasestorage.app',
            });
            
            console.log('Firebase Admin SDK initialized successfully');
        } catch (error) {
            console.error("Failed to initialize Firebase Admin SDK:", error);
            throw error;
        }
    }
    
    return {
        db: getFirestore(),
        storage: getStorage()
    };
}


export async function createReport(input: CreateReportInput) {
    const { userId, eventType, description, location, photoDataUri } = input;
    
    console.log('Server action called with input:', {
        userId,
        eventType,
        description,
        location,
        photoDataUriLength: photoDataUri?.length || 0
    });
    
    try {
        // Validate that photoDataUri is provided
        if (!photoDataUri || photoDataUri.trim() === '') {
            return { success: false, error: 'Photo is required but not provided.' };
        }

        // Initialize Firebase Admin
        console.log('Initializing Firebase Admin...');
        const { db, storage } = await getFirebaseAdmin();

        // Upload image to Firebase Storage
        console.log('Starting photo upload to Firebase Storage...');
        const bucket = storage.bucket();

        const matches = photoDataUri.match(/^data:(.+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            console.error('Invalid photo data URI format');
            return { success: false, error: 'Invalid photo data URI format.' };
        }
        
        const mimeType = matches[1];
        const base64Data = matches[2];
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Generate unique filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `reports/${timestamp}-${uuidv4()}.jpg`;
        
        console.log('Uploading file:', fileName, 'Size:', buffer.length, 'bytes');
        
        const file = bucket.file(fileName);

        await file.save(buffer, {
            metadata: { 
                contentType: mimeType,
                cacheControl: 'public, max-age=31536000',
            },
        });

        console.log('File uploaded successfully, making public...');
        await file.makePublic();
        const photoUrl = file.publicUrl();
        
        console.log('Photo URL generated:', photoUrl);

        // Import FieldValue for timestamp
        const { FieldValue } = await import('firebase-admin/firestore');

        // Save report to Firestore
        console.log('Saving report to Firestore...');
        const reportData = {
            userId,
            eventType,
            description,
            location,
            photoUrl,
            fileName, // Store filename for reference
            createdAt: FieldValue.serverTimestamp(),
            status: 'new',
        };
        
        const docRef = await db.collection('reports').add(reportData);
        console.log('Report saved with ID:', docRef.id);

        return { success: true, photoUrl, reportId: docRef.id };

    } catch (error: any) {
        console.error('Error in createReport server action:', error);
        return { success: false, error: error.message || 'An unexpected server error occurred.' };
    }
}
