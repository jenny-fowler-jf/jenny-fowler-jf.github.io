// Gets photos ready to share: npm run clean-photos
// Removes hidden details, such as where a photo was taken, and shrinks very large photos.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const folder = process.argv[2] ?? 'src/content';
let cleaned = 0, checked = 0, unknown = 0;
for (const name of fs.readdirSync(folder, { recursive: true })) {
  const file = path.join(folder, name);
  if (/\.(heic|heif|gif|tiff?|avif)$/i.test(name)) { unknown++; console.log(`Not checked: ${file}. Please save it as a JPG first.`); continue; }
  if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
  checked++;
  const photo = fs.readFileSync(file), info = await sharp(photo).metadata();
  const hidden = info.exif || info.xmp || info.iptc || info.comments?.length, big = Math.max(info.width, info.height) > 2000;
  if (!hidden && !big) continue;
  // Turn the photo the right way up first, because that is one of the hidden details.
  fs.writeFileSync(file, await sharp(photo).rotate().resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).toBuffer());
  cleaned++;
  console.log(`Cleaned: ${file}`);
}
console.log(`${checked} photos checked, ${cleaned} cleaned.${unknown ? ` ${unknown} could not be checked: don't commit those yet.` : ' All safe to commit.'}`);
if (unknown) process.exitCode = 1;
