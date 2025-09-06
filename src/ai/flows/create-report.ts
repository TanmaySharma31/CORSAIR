
'use server';

/**
 * @fileOverview This flow handles the creation of a new incident report.
 * It takes the report details, uploads the photo to Firebase Storage,
 * and saves the report data to Firestore.
 *
 * - createReport - A function that handles the report creation process.
 * - CreateReportInput - The input type for the createReport function.
 */

import { ai, app } from '@/ai/genkit';
import { z } from 'zod';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Get Firestore and Storage instances from the centralized app instance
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
  photoDataUri: z
    .string()
    .describe(
      "A photo of the incident, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type CreateReportInput = z.infer<typeof CreateReportInputSchema>;

export async function createReport(input: CreateReportInput): Promise<void> {
  await createReportFlow(input);
}

const createReportFlow = ai.defineFlow(
  {
    name: 'createReportFlow',
    inputSchema: CreateReportInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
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
    } catch (error: any) {
       console.error("Error creating report in flow: ", error);
       // Throw a more specific error to be caught by the action
       if (error.code) {
           throw new Error(`Firebase error (${error.code}): ${error.message}`);
       }
       throw new Error('An unexpected error occurred while creating the report.');
    }
  }
);
