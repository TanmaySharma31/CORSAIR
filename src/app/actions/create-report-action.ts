
'use server';

import { createReport } from '@/ai/flows/create-report';
import type { CreateReportInput } from '@/ai/flows/create-report';

// This server action now acts as a simple pass-through to the Genkit flow.
// This keeps the client-side code clean and separates concerns.
export async function createReportAction(
  input: CreateReportInput
): Promise<{ success: boolean; error?: string }> {
  try {
    await createReport(input);
    return { success: true };
  } catch (error: any) {
    console.error('Error in createReportAction:', error);
    // Pass a user-friendly error message back to the client.
    return { success: false, error: error.message || 'Failed to create report.' };
  }
}
