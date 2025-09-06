
'use server';

/**
 * @fileOverview This flow handles the creation of a new incident report.
 * - createReport - A function that uploads a photo and saves report data.
 * - CreateReportInput - The input type for the createReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { getApps, initializeApp, FirebaseApp } from 'firebase/app';

// Initialize Firebase
const firebaseConfig = {
  projectId: 'auth-swapper',
  appId: '1:51956206240:web:a58a127864ff743c4317c5',
  storageBucket: 'auth-swapper.appspot.com',
  apiKey: 'AIzaSyBKDCz78kJ5nDcfCW9JGxlCs6yC4ieT7M8',
  authDomain: 'auth-swapper.firebaseapp.com',
  messagingSenderId: '51956206240',
};

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const db = getFirestore(app);
const storage = getStorage(app);


const CreateReportInputSchema = z.object({
  userId: z.string().describe('The ID of the user submitting the report.'),
  eventType: z.string().describe('The type of event being reported.'),
  description: z.string().describe('A description of the event.'),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  photoDataUri: z.string().describe("A photo of the incident, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type CreateReportInput = z.infer<typeof CreateReportInputSchema>;

export async function createReport(input: CreateReportInput): Promise<void> {
  return createReportFlow(input);
}

const createReportFlow = ai.defineFlow(
  {
    name: 'createReportFlow',
    inputSchema: CreateReportInputSchema,
    outputSchema: z.void(),
  },
  async ({ userId, eventType, description, location, photoDataUri }) => {

    try {
      // 1. Upload image to Firebase Storage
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

    } catch (error) {
      console.error("Error creating report:", error);
      // Re-throw the error to be caught by the client
      throw new Error("Failed to create report in the flow.");
    }
  }
);
