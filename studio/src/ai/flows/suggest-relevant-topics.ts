'use server';

/**
 * @fileOverview A flow to suggest relevant news topics based on initial category selections.
 *
 * - suggestRelevantTopics - A function that suggests relevant news topics.
 * - SuggestRelevantTopicsInput - The input type for the suggestRelevantTopics function.
 * - SuggestRelevantTopicsOutput - The return type for the suggestRelevantTopics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelevantTopicsInputSchema = z.object({
  categories: z
    .array(z.string())
    .describe('A list of categories the user is interested in.'),
});
export type SuggestRelevantTopicsInput = z.infer<typeof SuggestRelevantTopicsInputSchema>;

const SuggestRelevantTopicsOutputSchema = z.object({
  suggestedTopics: z
    .array(z.string())
    .describe('A list of suggested news topics based on the input categories.'),
});
export type SuggestRelevantTopicsOutput = z.infer<typeof SuggestRelevantTopicsOutputSchema>;

export async function suggestRelevantTopics(
  input: SuggestRelevantTopicsInput
): Promise<SuggestRelevantTopicsOutput> {
  return suggestRelevantTopicsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelevantTopicsPrompt',
  input: {schema: SuggestRelevantTopicsInputSchema},
  output: {schema: SuggestRelevantTopicsOutputSchema},
  prompt: `Based on the categories the user is interested in, suggest some relevant news topics.

Categories: {{categories}}

Suggested Topics (maximum of 5):`,
});

const suggestRelevantTopicsFlow = ai.defineFlow(
  {
    name: 'suggestRelevantTopicsFlow',
    inputSchema: SuggestRelevantTopicsInputSchema,
    outputSchema: SuggestRelevantTopicsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
