// Picks books up and puts them back. The web address decides which book is open:
// "/" is the bookcase, "/books/swimming/" is an open book and "/settings/" is the settings book, so links and the back button just work.
import { showSettings, watchSettings } from './preferences';

const dialog = () => document.querySelector<HTMLDialogElement>('#open-book')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pages = new Map<string, Promise<{ title: string; parts: Node[] }>>();
// Each book is known by its address, such as "/books/swimming/".
const wanted = () => { const path = location.pathname.replace(/\/*$/, '/'); return path === '/' ? undefined : path; };
const onShelf = (id: string) => document.querySelector(`.shelf a.book[href="${CSS.escape(id)}"]`)?.parentElement ?? undefined;

let current: string | undefined; // the book that is open now
let shelfTitle = '';             // the browser tab's title when no book is open
let busy = false, hurry = false; // hurry: skip to the end, because the visitor has moved on
let running: Animation[] = [];
let queue = Promise.resolve();

/** Fetches a book's own page and keeps the open book from it. */
function load(id: string) {
  if (!pages.has(id)) {
    const page = fetch(id).then(async (response) => {
      if (!response.ok) throw new Error(`Couldn't open ${id}`);
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      return { title: doc.title, parts: [...doc.querySelector('#open-book')!.children] };
    });
    page.catch(() => pages.delete(id));
    pages.set(id, page);
  }
  return pages.get(id)!;
}

async function play(moves: [Element, Keyframe[], KeyframeAnimationOptions][]) {
  running = moves.map(([element, frames, options]) => element.animate(frames, { fill: 'both', ...options }));
  if (hurry) running.forEach((a) => a.finish());
  await Promise.allSettled(running.map((a) => a.finished));
}
const box = (element: HTMLElement, r: { left: number; top: number; width: number; height: number }) =>
  Object.assign(element.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
const make = (className: string, ...children: Node[]) => {
  const element = document.createElement('div');
  element.className = className;
  element.append(...children);
  return element;
};

/** Moves a book between the shelf and the reader. Closing plays the same moves backwards. */
async function move(id: string, spine: DOMRect, opening: boolean) {
  const spread = dialog().querySelector<HTMLElement>('.spread')!, shade = dialog().querySelector('.shade')!;
  const left = spread.querySelector<HTMLElement>('.left')!, li = onShelf(id)!;
  const cover = spread.querySelector<HTMLElement>('.right')!.getBoundingClientRect(), centre = cover.top + cover.height / 2;
  const front = () => { const f = make('front', document.createTextNode(spread.querySelector('h2')!.textContent!)); return f; };

  // The flying book: its spine, with the front cover folded back behind the right-hand edge.
  const grow = cover.height / spine.height, copy = li.querySelector('.book')!.cloneNode(true) as HTMLElement, face = front();
  copy.removeAttribute('href');
  const spineFace = make('', copy), flyer = make('flyer', spineFace, face);
  flyer.style.cssText = `${li.getAttribute('style')};--u:${(li.offsetHeight / Number(li.style.getPropertyValue('--h'))) * grow}px`;
  spineFace.style.height = '100%';
  face.style.width = `${cover.width}px`;
  box(flyer, { left: cover.left - spine.width * grow, top: cover.top, width: spine.width * grow, height: cover.height });

  // The cover that swings open. Its other side is the left-hand page.
  const inside = left.cloneNode(true) as HTMLElement;
  inside.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  const leaf = make('leaf', front(), inside);
  box(leaf, cover);

  const stage = make('stage', flyer);
  stage.setAttribute('aria-hidden', 'true');
  stage.style.cssText = ['--spine', '--spine-ink', '--font', '--weight', '--scale'].map((v) => `${v}:${spread.style.getPropertyValue(v)}`).join(';');
  dialog().append(stage);

  const x = spine.right - cover.left, y = spine.top + spine.height / 2 - centre, small = 1 / grow;
  const place = (dx: number, dy: number, scale: number, turn: number) => ({ transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotateY(${turn}deg)` });
  const direction = opening ? 'normal' : 'reverse';
  const fly = () => {
    stage.replaceChildren(flyer);
    spread.style.visibility = 'hidden';
    return play([
      [flyer, [place(x, y, small, 0), { ...place(x, y - spine.height * 0.1, small * 1.1, 0), offset: 0.25, easing: 'cubic-bezier(.5,0,.2,1)' }, place(0, 0, 1, -90)], { duration: opening ? 900 : 750, direction }],
      // Look straight at the spine first, then at the middle of the room.
      [stage, [{ perspectiveOrigin: `${spine.right}px ${spine.top + spine.height / 2}px` }, { perspectiveOrigin: `${innerWidth / 2}px ${innerHeight / 2}px` }], { duration: opening ? 900 : 750, direction }],
      [shade, [{ opacity: 0 }, { opacity: 1 }], { duration: opening ? 900 : 750, direction }],
    ]);
  };
  const turnCover = () => {
    stage.replaceChildren(leaf);
    spread.style.visibility = '';
    left.style.visibility = 'hidden';
    return play([[leaf, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], { duration: opening ? 700 : 500, easing: 'cubic-bezier(.45,.05,.3,1)', direction }]]);
  };
  if (opening) { await fly(); await turnCover(); } else { await turnCover(); await fly(); }
  stage.remove();
  spread.style.visibility = left.style.visibility = '';
}

async function open(id: string, animate: boolean) {
  const { title, parts } = await load(id), li = onShelf(id), spine = li?.querySelector('.book')!.getBoundingClientRect();
  dialog().replaceChildren(...parts.map((p) => p.cloneNode(true)));
  showSettings(dialog());
  if (dialog().open) dialog().close();
  dialog().showModal();
  current = id;
  document.title = title;
  li?.classList.add('out');
  if (animate && li && spine && !calm.matches) await move(id, spine, true);
  // Start at the title, so screen readers read it and the keyboard carries on from there.
  [...dialog().querySelectorAll<HTMLElement>('.spread h2')].find((h) => h.offsetParent)?.focus({ preventScroll: true });
}

async function close() {
  const id = current!, li = onShelf(id);
  li?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  if (li && !calm.matches) await move(id, li.querySelector('.book')!.getBoundingClientRect(), false);
  li?.classList.remove('out');
  current = undefined;
  if (dialog().open) dialog().close();
  dialog().replaceChildren();
  document.title = shelfTitle;
  li?.querySelector<HTMLElement>('.book')?.focus({ preventScroll: true });
}

/** Makes the room match the web address. */
function sync() {
  if (busy) { hurry = true; running.forEach((a) => a.finish()); }
  queue = queue.then(async () => {
    const id = wanted();
    if (id === current) return;
    busy = true;
    hurry = false;
    try {
      if (current) await close();
      if (id) await open(id, true);
    } catch { location.reload(); } // for example, no connection: let the browser show the page itself
    busy = false;
  });
}

function putBack() {
  if (!current && !busy) return;
  if (history.state?.fromShelf) history.back();
  else { history.pushState(null, '', '/'); sync(); }
}

export function startBooks() {
  shelfTitle = document.querySelector('h1')!.textContent!;
  watchSettings(dialog());
  const shelfBook = (event: Event) => (event.target as Element).closest('a.book')?.getAttribute('href');

  document.querySelectorAll('.shelf').forEach((shelf) => {
    shelf.addEventListener('click', (event) => {
      const e = event as MouseEvent, id = shelfBook(e);
      if (!id || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // new tabs still work
      e.preventDefault();
      if (busy) return;
      history.pushState({ fromShelf: true }, '', id);
      sync();
    });
    // Get the book ready as soon as someone reaches for it.
    for (const reach of ['pointerover', 'focusin']) shelf.addEventListener(reach, (e) => { const id = shelfBook(e); if (id) load(id).catch(() => {}); });
  });

  dialog().addEventListener('click', (e) => {
    const target = e.target as Element;
    if (target.closest('.put-back')) { e.preventDefault(); putBack(); }
    else if (!busy && !target.closest('.spread')) putBack();
  });
  dialog().addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); putBack(); } });
  dialog().addEventListener('cancel', (e) => { e.preventDefault(); putBack(); });
  addEventListener('popstate', sync);

  // Arriving straight at a book's own address: it is already open.
  const id = wanted();
  if (id && dialog().open) {
    pages.set(id, Promise.resolve({ title: document.title, parts: [...dialog().children].map((p) => p.cloneNode(true)) }));
    open(id, false);
  }
}
