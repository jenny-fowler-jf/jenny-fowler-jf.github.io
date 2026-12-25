import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { BOOK_COLOURS, BOOK_DESIGNS, BOOK_FONTS, OBJECT_POSITIONS } from './lib/colours';

const choice = <const T extends readonly [string, ...string[]]>(setting: string, options: T) =>
  z.enum(options, { error: `"${setting}" must be one of: ${options.join(', ')}.` });

const books = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/books' }),
  schema: z.strictObject({
    title: z.string({ error: 'Every book needs a "title".' }).min(1, 'The "title" is empty.'),
    shelf: z.string({ error: 'Every book needs a "shelf", such as about-me.' }),
    importance: z.number({ error: '"importance" must be a number, such as 20. Higher numbers get better spots.' }),
    colour: choice('colour', BOOK_COLOURS),
    size: choice('size', ['small', 'medium', 'large']).default('medium'),
    design: choice('design', BOOK_DESIGNS).default('plain'),
    font: choice('font', BOOK_FONTS).default('classic'),
    titleSize: choice('titleSize', ['small', 'medium', 'large']).default('medium'),
    status: z.string().optional(),
    date: z.coerce.date({ error: '"date" must look like 2026-12-25.' }).optional(),
    draft: z.boolean({ error: '"draft" must be true or false.' }).default(false),
  }),
});

const objects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/objects' }),
  schema: z.strictObject({
    name: z.string({ error: 'Every object needs a "name".' }),
    picture: z.string({ error: 'Every object needs a "picture", such as globe.svg.' }),
    position: choice('position', OBJECT_POSITIONS),
    order: z.number({ error: '"order" must be a number, such as 10.' }).default(10),
    size: choice('size', ['small', 'medium', 'large']).default('medium'),
  }),
});

export const collections = { books, objects };
