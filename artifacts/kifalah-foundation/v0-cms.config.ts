import { z } from 'zod';
import { defineCollection, defineConfig, fields } from 'v0-cms/config';

export default defineConfig({
  collections: {
    gallery: defineCollection({
      label: 'Gallery descriptions',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        photos: z.array(z.object({
          filename: z.string().min(1),
          description: fields.textarea(),
        })),
      }),
    }),
  },
});
