// Sizes in metres, measured on the plane of the bookcase front (z = FRONT).
// "image" is what gets rendered; "focus" is the part every screen must show.
export const FRONT = 0.34, CAMERA = 6.5;
export const layouts = {
  laptop: { ppm: 400, image: [-2.75, 2.65, -0.45, 2.25], focus: [-2.36, 2.1, -0.09, 1.93], ceiling: 1.95, book: { x: 0.72, w: 2.62, row: 0.55 }, fire: { x: -1.42 } },
  wide: { ppm: 345, image: [-3.45, 3.45, -0.6, 2.85], focus: [-2.85, 2.85, -0.1, 2.36], ceiling: 2.36, book: { x: 0, w: 2.12, row: 0.66 }, fire: { x: -1.95 }, window: { x: 1.97, glass: [1.361, 2.311, 1.082, 1.928] } },
  phone: { ppm: 560, image: [-1.7, 1.7, -0.4, 2.35], focus: [-0.6, 0.6, -0.05, 1.93], ceiling: 1.95, book: { x: 0, w: 1.16, row: 0.55 } },
};
export const bookcase = ({ book: { x, w, row } }) => {
  const side = 0.06, base = 0.11, board = 0.035;
  return { side, base, board, left: x - w / 2, right: x + w / 2, inner: [x - w / 2 + side, x + w / 2 - side], shelfTops: [0, 1, 2].map((i) => base + i * row), top: base + 3 * row };
};
