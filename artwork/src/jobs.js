import { restartRandom } from './kit.js'; import { buildRoom } from './room.js'; import { buildThing } from './things.js';
// A job is "layout.pass" (such as "laptop.day") or "thing.name" (such as "thing.globe").
export function create(job) { restartRandom(); const [name, pass] = job.split('.'); return name === 'thing' ? buildThing(pass) : buildRoom(name, pass); }
