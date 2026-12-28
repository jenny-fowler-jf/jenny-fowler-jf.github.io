import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { BOOK_COLOURS, BOOK_DESIGNS, BOOK_FONTS, OBJECT_POSITIONS, READING_STATUSES } from './lib/colours';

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
    contains: choice('contains', ['library-card', 'atlas']).optional(), // something special inside the book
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

// Books I've read, or want to. They live on the library card, never on the shelves.
const reading = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/reading' }),
  schema: z.strictObject({
    title: z.string({ error: 'Every reading entry needs a "title".' }).min(1, 'The "title" is empty.'),
    author: z.string({ error: 'Every reading entry needs an "author".' }).min(1, 'The "author" is empty.'),
    status: choice('status', READING_STATUSES),
    finished: z.coerce.date({ error: '"finished" must look like 2026-12-25. Delete the line if you don\'t have a date.' }).optional(),
    where: z.string().optional(),
    place: z.string().optional(), // the file name of a place in the atlas, such as turunc
    found: z.string().optional(),
  }),
});

// Places I've been. They live in the atlas, never on the shelves.
const places = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/places' }),
  schema: z.strictObject({
    name: z.string({ error: 'Every place needs a "name".' }).min(1, 'The "name" is empty.'),
    country: z.string({ error: 'Every place needs a "country".' }).min(1, 'The "country" is empty.'),
    latitude: z.number({ error: '"latitude" must be a number, such as 36.77. South of the equator starts with a minus.' }).min(-56, 'The map stops at latitude -56, so this place is too far south.').max(81, 'The map stops at latitude 81. Are latitude and longitude the right way round?'),
    longitude: z.number({ error: '"longitude" must be a number, such as 28.25. West of London starts with a minus.' }).min(-180, '"longitude" must be between -180 and 180.').max(180, '"longitude" must be between -180 and 180.'),
    visited: z.union([z.string(), z.number()], { error: '"visited" needs quotation marks, such as "June 2025".' }).transform(String).optional(),
  }),
});

export const collections = { books, objects, reading, places };
