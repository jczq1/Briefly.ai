import { config } from 'dotenv';
config();

import '@/ai/flows/tailor-newsletter-content.ts';
import '@/ai/flows/generate-article-summary.ts';
import '@/ai/flows/suggest-relevant-topics.ts';
import '@/ai/flows/generate-articles-for-topic.ts';
