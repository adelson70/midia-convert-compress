import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const postSchema = z.object({
  title: z.string().max(70),
  description: z.string().min(50).max(165),
  translationKey: z.string(),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  category: z.enum([
    'image',
    'video',
    'audio',
    'pdf',
    'compression',
    'conversion',
    'tutorials',
  ]),
  keyword: z.string(),
  pillar: z.boolean().default(false),
  draft: z.boolean().default(false),
});

const blogEn = defineCollection({
  loader: glob({ base: './src/content/blog/en', pattern: '**/*.md' }),
  schema: postSchema,
});

const blogPt = defineCollection({
  loader: glob({ base: './src/content/blog/pt', pattern: '**/*.md' }),
  schema: postSchema,
});

export const collections = { blogEn, blogPt };
