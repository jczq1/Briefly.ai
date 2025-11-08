'use server';

/**
 * @fileOverview A flow to generate a list of current news articles for a given topic.
 *
 * - generateArticlesForTopic - A function that generates three news articles.
 * - GenerateArticlesForTopicInput - The input type for the function.
 * - GenerateArticlesForTopicOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateArticlesForTopicInputSchema = z.object({
  topic: z.string().describe('The news topic to generate articles for (e.g., "Finance").'),
});
export type GenerateArticlesForTopicInput = z.infer<typeof GenerateArticlesForTopicInputSchema>;

const GeneratedArticleSchema = z.object({
    title: z.string().describe('The real headline of a recent, significant news article.'),
    summary: z.string().describe('A one to two-sentence summary of the real article content.'),
    url: z.string().url().describe('A Google search URL for the article\'s headline (e.g., "https://www.google.com/search?q=...").'),
    source: z.string().describe('The name of a major news publication that reported the story (e.g., "Reuters", "The Wall Street Journal").'),
});

export type GeneratedArticle = z.infer<typeof GeneratedArticleSchema>;

const GenerateArticlesForTopicOutputSchema = z.object({
  articles: z.array(GeneratedArticleSchema).length(3).describe('An array of exactly three generated news articles based on real events.'),
});
export type GenerateArticlesForTopicOutput = z.infer<typeof GenerateArticlesForTopicOutputSchema>;


export async function generateArticlesForTopic(
  input: GenerateArticlesForTopicInput
): Promise<GenerateArticlesForTopicOutput> {
  return generateArticlesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateArticlesPrompt',
  input: { schema: GenerateArticlesForTopicInputSchema },
  output: { schema: GenerateArticlesForTopicOutputSchema },
  prompt: `You are an expert news editor. Your task is to find three REAL, significant, and recent news articles based on the provided topic.

For each article, you must provide:
1.  The actual, verifiable headline.
2.  A brief, accurate summary of the story.
3.  The name of a major news publication that covered the story (e.g., "Reuters", "Associated Press", "The New York Times").
4.  A Google search URL for the exact headline. The URL should be in the format: https://www.google.com/search?q=<URL-encoded-headline>

Topic: {{{topic}}}
`,
});

const generateArticlesFlow = ai.defineFlow(
  {
    name: 'generateArticlesFlow',
    inputSchema: GenerateArticlesForTopicInputSchema,
    outputSchema: GenerateArticlesForTopicOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    // Post-process to ensure the source is used in the URL if not already present
    if (output && output.articles) {
      output.articles.forEach(article => {
        const encodedTitle = encodeURIComponent(article.title);
        article.url = `https://www.google.com/search?q=${encodedTitle}`;
      });
    }
    return output!;
  }
);
