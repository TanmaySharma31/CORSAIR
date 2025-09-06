
'use server';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// This is the server-side action to create a report.
// It handles file uploads and database writes securely on the server.

const firebaseConfig = {
  projectId: 'auth-swapper',
  appId: '1:51956206240:web:a58a127864ff743c4317c5',
  storageBucket: 'auth-swapper.appspot.com',
  apiKey: 'AIzaSyBKDCz78kJ5nDcfCW9JGxlCs6yC4ieT7M8',
  authDomain: 'auth-swapper.firebaseapp.com',
  messagingSenderId: '51956206240',
};

// Initialize Firebase for server-side operations if not already initialized
// Use a unique name for the app instance to avoid conflicts
const app = !getApps().some(app => app.name === 'server-action') 
  ? initializeApp(firebaseConfig, "server-action") 
  : getApp("server-action");

const db = getFirestore(app);
const storage = getStorage(app);


interface CreateReportInput {
  userId: string;
  eventType: string;
  description: string;
  location: {
    lat: number;
    lng: number;
  };
  photoDataUri: string;
}

export async function createReportAction(
  input: CreateReportInput
): Promise<{ success: boolean; error?: string }> {
  try {
    const { userId, eventType, description, location, photoDataUri } = input;

    // 1. Upload image to Firebase Storage from the server
    const storageRef = ref(storage, `reports/${uuidv4()}.jpg`);
    const uploadResult = await uploadString(storageRef, photoDataUri, 'data_url');
    const photoUrl = await getDownloadURL(uploadResult.ref);

    // 2. Save report to Firestore
    await addDoc(collection(db, 'reports'), {
      userId,
      eventType,
      description,
      location,
      photoUrl,
      createdAt: serverTimestamp(),
      status: 'new', // e.g., new, verified, resolved
    });

    return { success: true };
  } catch (error: any) {
    console.error('Error in createReportAction:', error);
    // Pass a more specific error message back to the client.
    let errorMessage = 'An unexpected error occurred. Please try again.';
    if (error.code) {
        switch (error.code) {
            case 'storage/unauthorized':
                errorMessage = "You don't have permission to upload files. Please check your Storage Rules in the Firebase console.";
                break;
            case 'storage/unknown':
                 errorMessage = "An unknown Storage error occurred. This might be a CORS issue. Please check your bucket's CORS configuration in the Google Cloud console.";
                 break;
            default:
                errorMessage = `A Firebase error occurred: ${error.message}`;
        }
    }
     return { success: false, error: errorMessage };
  }
}
