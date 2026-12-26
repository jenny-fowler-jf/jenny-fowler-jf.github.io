import { parse } from 'yaml';
import { getCollection } from 'astro:content';
import { READING_STATUSES } from './colours';
import shelvesFile from '../settings/shelves.yaml?raw';
import siteFile from '../settings/site.yaml?raw';

const pictures = import.meta.glob<string>('../content/objects/*.{svg,png,webp,jpg}', { eager: true, query: '?url', import: 'default' });

export interface Shelf { id: string; name: string }
export const getShelves = (): Shelf[] => parse(shelvesFile);
export const getSite = (): { title: string } => parse(siteFile);

/** Published books, checked against the shelf list. */
export async function getBooks() {
  const shelves = getShelves();
  const books = await getCollection('books', ({ data }) => !data.draft);
  for (const book of books) {
    if (!shelves.some((shelf) => shelf.id === book.data.shelf)) {
      throw new Error(
        `The book file "${book.id}.md" is on a shelf called "${book.data.shelf}", which doesn't exist. ` +
        `Use one of: ${shelves.map((s) => s.id).join(', ')}. Shelves are listed in src/settings/shelves.yaml.`);
    }
  }
  return books;
}

/** The library card: by status, then newest finished first, then A to Z. */
export async function getReading() {
  return (await getCollection('reading')).sort((a, b) =>
    READING_STATUSES.indexOf(a.data.status) - READING_STATUSES.indexOf(b.data.status) ||
    (b.data.finished?.getTime() ?? 0) - (a.data.finished?.getTime() ?? 0) ||
    a.data.title.localeCompare(b.data.title, 'en-GB'));
}

/** Objects around the room, each matched to the picture beside it. */
export async function getObjects() {
  const objects = await getCollection('objects');
  return objects
    .map(({ id, data }) => {
      const src = pictures[`../content/objects/${data.picture}`];
      if (!src) {
        throw new Error(
          `The object file "${id}.md" uses a picture called "${data.picture}", ` +
          `but there is no such file in src/content/objects.`);
      }
      return { ...data, id, src };
    })
    .sort((a, b) => a.order - b.order);
}
