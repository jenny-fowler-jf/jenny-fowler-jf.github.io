// Works out where every book sits. Used when the site is built and again in the
// browser, when a visitor changes the order or the screen is a different width.
import { BOOK_COLOURS, type BookColour } from './colours';

export type Order = 'jenny' | 'title' | 'colour';
export interface BookInfo { id: string; title: string; importance: number; colour: BookColour; width: number }
export interface Placed { x: number; row: number }
export interface Filler { x: number; row: number; w: number; h: number; colour: BookColour; lean?: boolean; lift?: number; flat?: boolean; dx?: number; bands: number }
export interface Arrangement { rows: number; books: Map<string, Placed>; fillers: Filler[]; order: string[] }

export const ROW_HEIGHT = 186; // All sizes here are in units. One unit is --u in the theme.
const HEIGHTS: Record<string, number> = { small: 138, medium: 152, large: 166 };

const TITLE_SIZES: Record<string, number> = { small: 16, medium: 19, large: 23 };

/** Long titles wrap onto more lines, and get a thicker spine to fit them. */
export function spine(title: string, size: string, titleSize: string, font: { scale: number; width: number }, padding = 24) {
  const height = HEIGHTS[size];
  const fontSize = TITLE_SIZES[titleSize] * font.scale;
  const room = height - 36;
  let lines = 1, line = 0;
  for (const word of title.split(' ')) {
    const length = word.length * fontSize * font.width;
    const space = fontSize * 0.28;
    if (line && line + space + length > room) { lines++; line = length; }
    else line += (line ? space : 0) + length;
  }
  return { height, fontSize: Math.round(fontSize * 10) / 10, width: Math.round(lines * fontSize * 1.16 + padding) };
}

function randomiser(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sortBooks(books: BookInfo[], order: Order) {
  const byTitle = (a: BookInfo, b: BookInfo) => a.title.localeCompare(b.title, 'en', { numeric: true });
  const hue = (b: BookInfo) => BOOK_COLOURS.indexOf(b.colour);
  return [...books].sort((a, b) =>
    order === 'title' ? byTitle(a, b)
    : order === 'colour' ? hue(a) - hue(b) || byTitle(a, b)
    : b.importance - a.importance || byTitle(a, b));
}

export function arrange(books: BookInfo[], width: number, order: Order, seed: string, reserve = 0): Arrangement {
  if (!Number.isFinite(width)) throw new Error('arrange() needs a real shelf width.');
  const sorted = sortBooks(books, order);
  const result: Arrangement = { rows: 0, books: new Map(), fillers: [], order: sorted.map((b) => b.id) };

  // 1. Share the real books between rows, leaving a little room for unnamed ones.
  const rows: BookInfo[][] = [[]];
  let used = 0;
  for (const book of sorted) {
    const w = book.width + 1;
    if (used + w > width * 0.86 && rows.at(-1)!.length) { rows.push([]); used = 0; }
    rows.at(-1)!.push(book);
    used += w;
  }

  // Keep room at the end of the last row, for example for the settings book.
  if (reserve && used + reserve > width * 0.86) rows.push([]);

  // 2. Fill the gaps in each row with unnamed books, so the shelves look full.
  rows.forEach((row, r) => {
    const random = randomiser(`${seed}-${r}`);
    let space = width - 4 - (r === rows.length - 1 ? reserve : 0) - row.reduce((sum, b) => sum + b.width + 1, 0);
    type Piece = { w: number; hue: number; fillers: Omit<Filler, 'x' | 'row'>[] };
    const pieces: Piece[] = [];
    // mostly quiet colours, so the books with titles stand out
    const quiet: BookColour[] = ['cream', 'cream', 'cream', 'sage', 'sage', 'forest', 'teal', 'sky', 'navy', 'terracotta', 'plum', 'mustard'];
    const colour = () => order === 'colour' ? BOOK_COLOURS[Math.floor(random() * BOOK_COLOURS.length)] : quiet[Math.floor(random() * quiet.length)];

    // wide rows get a little breathing space, and a second stack
    for (let i = 0; i < 2 && space > 330 && order !== 'colour'; i++) { const w = 26 + Math.floor(random() * 34); pieces.push({ w, hue: 0, fillers: [] }); space -= w; }
    for (let i = 0; i < (space > 420 ? 2 : space > 170 ? 1 : 0) && order !== 'colour'; i++) {
      const w = 92 + Math.floor(random() * 14);
      let lift = 0;
      const stack = Array.from({ length: 2 + Math.floor(random() * 3) }, (_, i) => {
        const h = 17 + Math.floor(random() * 8);
        const f = { w: w - i * 5 - Math.floor(random() * 6), h, colour: colour(), lift, flat: true, bands: 2 };
        lift += h;
        return f;
      });
      pieces.push({ w: w + 3, hue: 0, fillers: stack });
      space -= w + 3;
    }
    // a matching set or two
    for (let i = 0; i < 2 && space > 150; i++) {
      const n = 3 + Math.floor(random() * 3), w = 15 + Math.floor(random() * 7), h = 112 + Math.floor(random() * 36), c = colour(), bands = Math.floor(random() * 4);
      pieces.push({ w: n * w, hue: BOOK_COLOURS.indexOf(c), fillers: Array.from({ length: n }, (_, k) => ({ w: w - 1, h, colour: c, bands, dx: k * w })) });
      space -= n * w;
    }
    let leaning = false;
    while (space > 15) {
      const lean = !leaning && order !== 'colour' && space > 70 && random() > 0.8;
      let w = 14 + Math.floor(random() * 16);
      if (space - w < 15) w = Math.min(Math.floor(space), 36);
      const h = 108 + Math.floor(random() * 50);
      const c = colour();
      pieces.push({ w: w + (lean ? 18 : 0), hue: BOOK_COLOURS.indexOf(c), fillers: [{ w: w - 1, h, colour: c, lean, bands: Math.floor(random() * 4) }] });
      leaning ||= lean;
      space -= w + (lean ? 18 : 0);
    }

    // 3. Mix the two together, with the stacks and spaces shuffled in.
    for (let i = pieces.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pieces[i], pieces[j]] = [pieces[j], pieces[i]]; }
    type Slot = { hue: number; book?: BookInfo; piece?: Piece };
    let slots: Slot[] = [];
    if (order === 'colour') {
      slots = [
        ...row.map((book) => ({ hue: BOOK_COLOURS.indexOf(book.colour), book })),
        ...pieces.map((piece) => ({ hue: piece.hue, piece })),
      ].sort((a, b) => a.hue - b.hue);
    } else {
      const groups: Piece[][] = Array.from({ length: row.length + 1 }, () => []);
      pieces.forEach((piece, i) => groups[(i * 2 + (random() > 0.6 ? 1 : 0)) % groups.length].push(piece));
      groups.forEach((group, i) => {
        slots.push(...group.map((piece) => ({ hue: 0, piece })));
        if (row[i]) slots.push({ hue: 0, book: row[i] });
      });
    }
    let x = 2;
    for (const { book, piece } of slots) {
      if (book) {
        result.books.set(book.id, { x, row: r });
        x += book.width + 1;
      } else if (piece) {
        for (const f of piece.fillers) {
          const inset = f.flat ? (piece.w - f.w) / 2 : f.lean ? 17 : f.dx ?? 0;
          result.fillers.push({ ...f, x: Math.round(x + inset), row: r });
        }
        x += piece.w;
      }
    }
  });
  result.rows = rows.length;
  return result;
}

export const fillerStyle = (f: Filler) =>
  `--x:${f.x};--row:${f.row};--w:${f.w};--h:${f.h};--lift:${f.lift ?? 0};--spine:var(--book-${f.colour})`;
export const fillerClass = (f: Filler) =>
  `filler bands-${f.bands}${f.flat ? ' flat' : ''}${f.lean ? ' lean' : ''}`;
