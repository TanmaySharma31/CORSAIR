
'use server';

/**
 * @fileOverview This flow checks the availability of an email address.
 *
 * - checkEmailAvailability - A function that checks if an email is available.
 * - CheckEmailAvailabilityInput - The input type for the checkEmailAvailability function.
 * - CheckEmailAvailabilityOutput - The return type for the checkEmailAvailability function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getApps, initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, fetchSignInMethodsForEmail } from "firebase/auth";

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
const auth = getAuth(app);


const CheckEmailAvailabilityInputSchema = z.object({
  email: z.string().email().describe('The email address to check.'),
});
export type CheckEmailAvailabilityInput = z.infer<
  typeof CheckEmailAvailabilityInputSchema
>;

const CheckEmailAvailabilityOutputSchema = z.object({
  isAvailable: z
    .boolean()
    .describe(
      'Whether the email is available (not associated with an existing account).'
    ),
});
export type CheckEmailAvailabilityOutput = z.infer<
  typeof CheckEmailAvailabilityOutputSchema
>;

export async function checkEmailAvailability(
  input: CheckEmailAvailabilityInput
): Promise<CheckEmailAvailabilityOutput> {
  return checkEmailAvailabilityFlow(input);
}

const checkEmailAvailabilityFlow = ai.defineFlow(
  {
    name: 'checkEmailAvailabilityFlow',
    inputSchema: CheckEmailAvailabilityInputSchema,
    outputSchema: CheckEmailAvailabilityOutputSchema,
  },
  async ({email}) => {
    try {
        const methods = await fetchSignInMethodsForEmail(auth, email);
        return { isAvailable: methods.length === 0 };
    } catch (error) {
        console.error("Error checking email availability in flow: ", error);
        // Default to unavailable on error to prevent issues, or handle as needed
        return { isAvailable: false };
    }
  }
);
