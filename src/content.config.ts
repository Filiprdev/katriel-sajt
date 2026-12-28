import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Product types. Add a value here (and a label in src/lib/catalog.ts) to introduce a new type. */
export const productTypes = [
  'dress',
  'corset',
  'top',
  'blazer',
  'denim',
  'necklace',
  'choker',
  'earrings',
  'bracelet',
  'set',
  'headband',
  'headpiece',
  'crown',
  'hair-comb',
  'hair-pin',
  'hair-bow',
  'face-jewelry',
  'crystal-straps',
  'gloves',
  'veil',
  'tie',
] as const;

const categories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categories' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameSr: z.string(),
      /** One-line intro under the H1 on the shop page. */
      intro: z.string(),
      introSr: z.string(),
      /** SEO description. Falls back to the intro. */
      description: z.string().optional(),
      order: z.number(),
      /** Tile photo on the home page ("The House of Katriel"). */
      tileImage: image().optional(),
      /** Label shown in the tile while there is no photo. */
      tilePlaceholder: z.string().optional(),
    }),
});

const productCollections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/collections' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      /** Serbian name when it differs (Victoria → Viktorija). */
      nameSr: z.string().optional(),
      order: z.number(),
      cover: image().optional(),
      description: z.string().optional(),
      subtitle: z.string().optional(),
      subtitleSr: z.string().optional(),
      /** Collection story, one string per paragraph. */
      story: z.array(z.string()).default([]),
      storySr: z.array(z.string()).default([]),
      /** Shoot credits. Photos come from src/assets/media/collections/<id>/ (01.jpg is the cover). */
      credits: z
        .array(
          z.object({
            role: z.enum(['models', 'makeup', 'hair', 'dress', 'photographer']),
            names: z.array(z.string()).min(1),
          }),
        )
        .default([]),
    }),
});

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: reference('categories'),
      /** Optional: pieces whose type is not known yet only show under "All". */
      type: z.enum(productTypes).optional(),
      collections: z.array(reference('collections')).default([]),
      /** EUR, whole number. */
      price: z.number().nonnegative().optional(),
      priceOnRequest: z.boolean().default(false),
      featured: z.boolean().default(false),
      /** Manual sort within the category ("Featured"). Lower comes first. */
      order: z.number().default(100),
      /** Used for the "Newest" sort. */
      addedAt: z.coerce.date().optional(),
      madeToOrder: z.boolean().default(false),
      images: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            role: z.enum(['on-model', 'packshot', 'detail', 'back']),
          }),
        )
        .default([]),
      /** SEO description. Falls back to a generated one. */
      description: z.string().optional(),
      /** Virtual Atelier (AI try-on). See CLAUDE.md "Virtual Atelier". */
      tryOn: z
        .object({
          enabled: z.boolean().default(false),
          /** garment = asks for a full-length photo, jewelry = asks for a portrait. */
          kind: z.enum(['garment', 'jewelry']),
          /** Clean product photo for the AI, in public/tryon/ (stable URL), e.g. /tryon/earrings-crysta.jpg */
          image: z.string().regex(/^\/tryon\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/),
          /** One English sentence on how the piece is worn. Server only, sent to FASHN as inputs.prompt. */
          prompt: z.string().max(300).optional(),
        })
        .optional(),
    }),
});

// Astro reads this export. The product "collections" (Veronika, Dinasty, ...) are a content collection too.
export const collections = { categories, collections: productCollections, products };
