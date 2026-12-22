import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const localized = z.object({ it: z.string().min(1), en: z.string().min(1) });
const text = z.union([z.string().min(1), localized]);
const href = z.url({ protocol: /^(https|mailto)$/ }).optional();
const details = {
  seoDescription: localized.optional(),
  skills: z.array(z.object({
    icon: z.string().regex(/^(devicon-plain|lucide|boxicons|brand):[a-z0-9-]+$/),
    name: text,
    href,
  })).default([]),
  references: z.array(z.union([
    z.object({ label: text, value: text, href }),
    z.literal('personal-instagram'),
  ])).default([]),
};

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const dates = {
  order: z.number().int(),
  createdAt: z.iso.date(),
  updatedAt: z.iso.date(),
};
const card = z.object({
  id: slug,
  position: z.number().int().positive(),
  preview: z.string().regex(/^[a-z0-9_-]+$/).optional(),
});

function video(image: SchemaContext['image']) {
  return z.object({
    type: z.literal('video'),
    src: z.string().regex(/^(?:[a-z0-9_-]+\/)+[a-z0-9_-]+\.mp4$/),
    title: localized,
    poster: image(),
    duration: z.number().positive(),
    card: card.optional(),
  });
}

function sections(image: SchemaContext['image']) {
  const media = z.discriminatedUnion('type', [
    z.object({
      type: z.literal('image'),
      src: image(),
      animatedSrc: image().optional(),
      title: localized.optional(),
      alt: localized,
      card: card.optional(),
    }),
    video(image),
  ]);
  return z
    .array(
      z.object({
        title: localized.optional(),
        layout: z.enum(['portraits', 'pairs', 'graphics', 'identity', 'mixed', 'single']),
        media: z.array(media).min(1),
      }),
    )
    .refine((groups) => groups.length <= 1 || groups.every((group) => group.title), {
      message: 'Assegna un titolo a ogni categoria quando usi più griglie.',
    })
    .default([]);
}

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      ...dates,
      period: localized.optional(),
      description: localized,
      cover: z.object({ light: image(), dark: image().optional() }),
      ...details,
      sections: sections(image),
    }),
});

const other = defineCollection({
  loader: glob({ base: './src/content/other', pattern: '*.md' }),
  schema: ({ image }) => z.object({
    works: z.array(video(image).extend({
      ...dates,
      ...details,
      sections: sections(image),
      card,
      description: localized,
      period: localized.optional(),
    })),
  }),
});

export const collections = { projects, other };
