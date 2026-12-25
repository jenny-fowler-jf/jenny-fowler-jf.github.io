// Lettering for book spines. "scale" evens out how big each font looks, and
// "width" is its average letter width, used to work out how thick a spine must be.
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/berkshire-swash/latin-400.css';
import '@fontsource/special-elite/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/abril-fatface/latin-400.css';

export const SPINE_FONTS = {
  classic: { family: "'Fraunces Variable', Georgia, serif", weight: 600, scale: 1, width: 0.56 },
  elegant: { family: "'Playfair Display', Georgia, serif", weight: 700, scale: 1, width: 0.55 },
  storybook: { family: "'Berkshire Swash', Georgia, serif", weight: 400, scale: 1.08, width: 0.53 },
  typewriter: { family: "'Special Elite', 'Courier New', monospace", weight: 400, scale: 0.98, width: 0.56 },
  handwritten: { family: "'Caveat', cursive", weight: 700, scale: 1.34, width: 0.42 },
  modern: { family: "'Josefin Sans Variable', sans-serif", weight: 700, scale: 1.08, width: 0.52 },
  poster: { family: "'Abril Fatface', Georgia, serif", weight: 400, scale: 1, width: 0.55 },
};
