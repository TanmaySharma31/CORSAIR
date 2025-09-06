
'use server';

import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { app } from '@/lib/firebase'; // Use the initialized client-side app

// Get Firestore and Storage instances from the centralized app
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

export async function createReportAction(input: CreateReportInput): Promise<{ success: boolean, error?: string }> {
    const { userId, eventType, description, location, photoDataUri } = input;
    try {
      // 1. Upload image to Firebase Storage
      // The uuidv4 is used to create a unique filename.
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
      if (error.code === 'storage/unknown') {
        console.error("Firebase Storage Error: This is often a CORS configuration issue. Please ensure your storage bucket has the correct CORS settings. See https://firebase.google.com/docs/storage/web/cors for more information.", error);
        return { success: false, error: "Failed to upload image due to a permission error. Please check the CORS configuration on your Firebase Storage bucket." };
      }
      console.error("Error creating report:", error);
      // Return a structured error response with the actual error message
      return { success: false, error: error.message || "Failed to create report." };
    }
}
