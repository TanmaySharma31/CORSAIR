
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
            
            // Validate service account structure
            if (!serviceAccount.project_id || !serviceAccount.private_key || !serviceAccount.client_email) {
                throw new Error('Invalid service account key structure');
            }
            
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
    
    try {
        console.log('Starting report creation for user:', userId);
        
        // Initialize Firebase Admin
        const { db, storage } = await getFirebaseAdmin();

        // 1. Validate input data
        if (!userId || !eventType || !description || !location || !photoDataUri) {
            return { success: false, error: 'Missing required fields' };
        }

        // 2. Upload image to Firebase Storage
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

        console.log('Uploading photo to storage...');
        await file.save(buffer, {
            metadata: { 
                contentType: mimeType,
                cacheControl: 'public,max-age=31536000'
            },
        });

        await file.makePublic();
        const photoUrl = file.publicUrl();
        console.log('Photo uploaded successfully:', photoUrl);

        // Import FieldValue for timestamp
        const { FieldValue } = await import('firebase-admin/firestore');

        // 3. Save report to Firestore with additional fields
        const reportData = {
            userId,
            eventType,
            description,
            location,
            photoUrl,
            fileName,
            createdAt: FieldValue.serverTimestamp(),
            status: 'new',
            severity: 'medium', // Default severity
            updatedAt: FieldValue.serverTimestamp()
        };

        console.log('Saving report to Firestore...');
        const docRef = await db.collection('reports').add(reportData);
        console.log('Report saved successfully with ID:', docRef.id);

        return { 
            success: true, 
            photoUrl,
            reportId: docRef.id
        };

    } catch (error: unknown) {
        console.error('Error in createReport server action:', error);
        
        // More detailed error handling
        if (error instanceof Error) {
            if (error.message.includes('Invalid JWT')) {
                return { success: false, error: 'Authentication error. Please try again or contact support.' };
            }
            if (error.message.includes('Permission denied')) {
                return { success: false, error: 'Permission denied. Please check your account permissions.' };
            }
            if (error.message.includes('network')) {
                return { success: false, error: 'Network error. Please check your connection and try again.' };
            }
            return { success: false, error: error.message };
        }
        
        return { success: false, error: 'An unexpected server error occurred. Please try again.' };
    }
}
