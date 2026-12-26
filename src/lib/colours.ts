// Book colour names, in rainbow order. "By colour" sorting follows this list.
// The actual shades belong to the theme (see themes/cottage/theme.css).
export const BOOK_COLOURS = [
  'berry', 'red', 'terracotta', 'mustard', 'cream', 'sage', 'forest',
  'teal', 'sky', 'navy', 'lavender', 'plum',
] as const;
export type BookColour = (typeof BOOK_COLOURS)[number];
export const BOOK_DESIGNS = ['plain', 'bands', 'label', 'diamonds', 'waves'] as const;
export const BOOK_FONTS = ['classic', 'elegant', 'storybook', 'typewriter', 'handwritten', 'modern', 'poster'] as const;
export const OBJECT_POSITIONS = ['above-fireplace', 'mantel', 'mantel-hook', 'hearth'] as const;

/** Library card statuses, in the order they appear on the card. */
export const READING_STATUSES = ['Reading now', 'Up next', 'Favourite', 'Finished'] as const;
