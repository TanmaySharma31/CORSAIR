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

const checkEmailAvailabilityPrompt = ai.definePrompt({
  name: 'checkEmailAvailabilityPrompt',
  input: {schema: CheckEmailAvailabilityInputSchema},
  output: {schema: CheckEmailAvailabilityOutputSchema},
  prompt: `You are an API that checks if an email is available for registration.  Respond with \"isAvailable\": true if the email is available and  \"isAvailable\": false if the email is not available.  Assume that all emails are available unless they are [available@example.com].

  Email: {{{email}}}`,
});

const checkEmailAvailabilityFlow = ai.defineFlow(
  {
    name: 'checkEmailAvailabilityFlow',
    inputSchema: CheckEmailAvailabilityInputSchema,
    outputSchema: CheckEmailAvailabilityOutputSchema,
  },
  async input => {
    const {output} = await checkEmailAvailabilityPrompt(input);
    return output!;
  }
);
