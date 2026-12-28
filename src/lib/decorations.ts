// Chooses which seasonal decorations to show, using the visitor's date. Nothing here can cover a title or block a click:
// decorations are part of the room, which sits behind the books.
import { clock } from './sun';

/** Is a day inside a season? Days are "month-day", such as "12-25". Seasons can run past New Year. */
export const inSeason = (day: string, start: string, end: string) =>
  start <= end ? day >= start && day <= end : day >= start || day <= end;

/** How long ago a season began, in days. If two sets overlap, the one that began most recently wins. */
const daysSince = (day: string, start: string) => {
  const count = (d: string) => Date.UTC(2024, +d.slice(0, 2) - 1, +d.slice(3)) / 864e5;
  return (count(day) - count(start) + 366) % 366;
};

export function pickSet(sets: { id: string; start: string; end: string }[], show: string, day: string) {
  if (show !== 'auto') return sets.find((set) => set.id === show)?.id;
  return sets.filter((set) => inSeason(day, set.start, set.end)).sort((a, b) => daysSince(day, a.start) - daysSince(day, b.start))[0]?.id;
}

/** To preview, add for example ?decorations=christmas, ?decorations=off or ?date=2026-10-15 to the address. */
export function startDecorations() {
  const layers = [...document.querySelectorAll<HTMLElement>('.decorations')];
  if (!layers.length) return;
  const sets = layers.map(({ dataset }) => ({ id: dataset.set!, start: dataset.start!, end: dataset.end! }));
  const asked = new URLSearchParams(location.search).get('decorations'), two = (n: number) => String(n).padStart(2, '0');
  const show = asked && ['auto', 'off', ...sets.map((set) => set.id)].includes(asked) ? asked : layers[0].dataset.show!;
  const update = () => {
    const now = clock(), chosen = pickSet(sets, show, `${two(now.month)}-${two(now.day)}`);
    layers.forEach((layer) => { layer.hidden = layer.dataset.set !== chosen; });
    const room = layers.find((layer) => !layer.hidden)?.dataset.room; // some sets change the room itself
    if (room) document.documentElement.dataset.room = room; else delete document.documentElement.dataset.room;
  };
  update();
  setInterval(update, 60_000);
}
