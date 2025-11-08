'use server';

/**
 * @fileOverview This file defines a Genkit flow to tailor the newsletter content based on user-selected categories.
 *
 * - tailorNewsletterContent - A function that tailors the newsletter content.
 * - TailorNewsletterContentInput - The input type for the tailorNewsletterContent function.
 * - TailorNewsletterContentOutput - The return type for the tailorNewsletterContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TailorNewsletterContentInputSchema = z.object({
  newsItems: z.array(z.string()).describe('An array of news items to summarize.'),
  categories: z.array(z.string()).describe('An array of categories the user is interested in.'),
});
export type TailorNewsletterContentInput = z.infer<typeof TailorNewsletterContentInputSchema>;

const TailorNewsletterContentOutputSchema = z.object({
  tailoredSummaries: z.array(z.string()).describe('An array of tailored news summaries.'),
});
export type TailorNewsletterContentOutput = z.infer<typeof TailorNewsletterContentOutputSchema>;

export async function tailorNewsletterContent(
  input: TailorNewsletterContentInput
): Promise<TailorNewsletterContentOutput> {
  return tailorNewsletterContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'tailorNewsletterContentPrompt',
  input: {schema: TailorNewsletterContentInputSchema},
  output: {schema: TailorNewsletterContentOutputSchema},
  prompt: `You are an AI assistant specializing in tailoring news content for personalized newsletters.

  Given a list of news items and the user's selected categories, your task is to generate concise and engaging summaries for each news item, ensuring they are relevant to the user's interests.

  News Items:
  {{#each newsItems}}
  - {{{this}}}
  {{/each}}

  Categories:
  {{#each categories}}
  - {{{this}}}
  {{/each}}

  Please provide tailored summaries for each news item that aligns with the specified categories.

  Output the tailored summaries:
  {{#each newsItems}}
  - {{this}}
  {{/each}}
  `,
});

const tailorNewsletterContentFlow = ai.defineFlow(
  {
    name: 'tailorNewsletterContentFlow',
    inputSchema: TailorNewsletterContentInputSchema,
    outputSchema: TailorNewsletterContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
