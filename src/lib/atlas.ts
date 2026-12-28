// How places on Earth line up with the atlas map. The map picture (artwork/atlas.mjs) is drawn with the same sums,
// so pins always land in the right spot.
const EDGE = 18;                                  // the decorative border
const WEST = -210, EAST = 160, NORTH = 81, SOUTH = -56; // the page fold falls in the middle of the Atlantic
const rad = Math.PI / 180;
export const WIDTH = 1100;
const radius = (WIDTH - EDGE * 2) / ((EAST - WEST) * rad * Math.cos(30 * rad));
const down = (latitude: number) => radius * (1 + Math.cos(30 * rad)) * (Math.tan((NORTH * rad) / 2) - Math.tan((latitude * rad) / 2));
export const HEIGHT = Math.round(down(SOUTH) + EDGE * 2);
export const MAP = { EDGE, WEST, EAST, NORTH, SOUTH };

/** A spot on the map picture, which is WIDTH across and HEIGHT down. */
export const spot = (latitude: number, longitude: number) =>
  ({ x: EDGE + ((longitude - WEST) / (EAST - WEST)) * (WIDTH - EDGE * 2), y: EDGE + down(latitude) });

interface Pinned { data: { latitude: number; longitude: number } }
/** One pin for each place. Places too close to tell apart share a pin. */
export function getPins<T extends Pinned>(places: T[], apart = 30) {
  const pins: { x: number; y: number; places: T[] }[] = [];
  for (const place of places) {
    const { latitude, longitude } = place.data, at = spot(latitude, longitude > EAST ? longitude - 360 : longitude);
    const near = pins.find((pin) => Math.hypot(pin.x - at.x, pin.y - at.y) < apart);
    if (near) near.places.push(place);
    else pins.push({ ...at, places: [place] });
  }
  return pins;
}
