import { restartRandom } from './kit.js'; import { buildDecoration } from './decorations.js'; import { buildRoom } from './room.js'; import { buildThing } from './things.js';
// A job is "layout.pass" (such as "laptop.day"), "layout.pass.version" (such as "wide.day.summer"), "thing.name" (such as "thing.globe") or "deco.name" (such as "deco.autumn-pumpkins").
export function create(job) { restartRandom(); const [name, pass, version] = job.split('.'); return name === 'deco' ? buildDecoration(pass) : name === 'thing' ? buildThing(pass) : buildRoom(name, pass, version); }
