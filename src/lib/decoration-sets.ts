// Reads the decoration sets from src/decorations, and explains any mistakes in plain English.
import { parse } from 'yaml';
import settingsFile from '../settings/decorations.yaml?raw';

export const POSITIONS = ['bookcase-top', 'mantel-front', 'mantel-top', 'under-mantel', 'hearth-left', 'window', 'outside'];
const files = import.meta.glob<string>('../decorations/*/set.yaml', { eager: true, query: '?raw', import: 'default' });
const pictures = import.meta.glob<string>('../decorations/*/*.{webp,png,jpg,svg}', { eager: true, query: '?url&no-inline', import: 'default' });

export const SIZES = ['small', 'medium'];
/** Seasonal versions of the room, from the names of the theme's pictures (such as room-wide-day-summer.webp). */
export const ROOMS = Object.keys(import.meta.glob('../themes/cottage/pictures/room-wide-day-*.webp')).map((path) => path.match(/room-wide-day-(.+)\.webp$/)![1]);

export interface DecorationSet { id: string; name: string; start: string; end: string; room?: string; decorations: { position: string; size: string; day: string; night: string }[] }
export function getDecorations(): { show: string; sets: DecorationSet[] } {
  const sets = Object.entries(files).map(([path, text]) => {
    const id = path.split('/').at(-2)!, where = `src/decorations/${id}/set.yaml`, set = parse(text) ?? {}, wrong = (message: string) => new Error(`${where}: ${message}`);
    for (const key of ['start', 'end']) {
      const [, month, day] = String(set[key]).match(/^(\d\d)-(\d\d)$/) ?? [];
      if (!month || +month < 1 || +month > 12 || +day < 1 || +day > new Date(Date.UTC(2024, +month, 0)).getUTCDate()) throw wrong(`"${key}" must be a real month and day in quotation marks, such as "12-25".`);
    }
    if (set.room && !ROOMS.includes(set.room)) throw wrong(`"room" is "${set.room}", but it must be one of: ${ROOMS.join(', ')}. Delete the line to use the everyday room.`);
    if (!Array.isArray(set.decorations)) throw wrong('"decorations" needs a list with a picture and a position for each one.');
    return { id, name: set.name ?? id, start: set.start, end: set.end, room: set.room, decorations: set.decorations.map(({ picture, position, size = 'medium' }: { picture: string; position: string; size?: string }) => {
      if (!POSITIONS.includes(position)) throw wrong(`"${position}" isn't a position. Use one of: ${POSITIONS.join(', ')}.`);
      if (!SIZES.includes(size)) throw wrong(`"size" is "${size}", but it must be one of: ${SIZES.join(', ')}.`);
      const day = pictures[`../decorations/${id}/${picture}`];
      if (!day) throw wrong(`there is no picture called "${picture}" in src/decorations/${id}.`);
      return { position, size, day, night: pictures[`../decorations/${id}/${String(picture).replace(/(\.\w+)$/, '-night$1')}`] ?? day };
    }) };
  });
  const { show: chosen } = parse(settingsFile) ?? {}, show = chosen === false ? 'off' : String(chosen ?? 'auto'); // YAML reads a plain "off" as false
  const options = ['auto', 'off', ...sets.map((set) => set.id)];
  if (!options.includes(show)) throw new Error(`src/settings/decorations.yaml: "show" is "${show}", but it must be one of: ${options.join(', ')}.`);
  return { show, sets };
}
