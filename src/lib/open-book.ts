// Picks books up and puts them back. The web address decides which book is open:
// "/" is the bookcase, "/books/swimming/" is an open book and "/settings/" is the settings book, so links and the back button just work.
import { showSettings, watchSettings } from './preferences';
import { clearSearch, emptyBox, showRecipes, watchRecipes } from './recipes';

const dialog = () => document.querySelector<HTMLDialogElement>('#open-book')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pages = new Map<string, Promise<{ title: string; parts: Node[] }>>();
// Each book is known by its address, such as "/books/swimming/".
const wanted = () => { const path = location.pathname.replace(/\/*$/, '/'); return path === '/' ? undefined : path; };
// A book can have pages with their own addresses, such as "/books/tea-and-a-good-book/the-starless-sea/".
const bookOf = (id: string) => id.match(/^\/books\/[^/]+\//)?.[0] ?? id;
const onShelf = (id: string) => document.querySelector(`.shelf a.book[href="${CSS.escape(bookOf(id))}"]`)?.parentElement ?? undefined;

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

/** A copy of a page, just for show. */
const copyOf = (page: HTMLElement) => {
  const copy = page.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  return copy;
};
const makeStage = (spread: HTMLElement, ...children: Node[]) => {
  const stage = make('stage', ...children);
  stage.setAttribute('aria-hidden', 'true');
  stage.style.cssText = ['--spine', '--spine-ink', '--font', '--weight', '--scale'].map((v) => `${v}:${spread.style.getPropertyValue(v)}`).join(';');
  dialog().append(stage);
  return stage;
};

// How deep a page is inside its book. In the atlas, the index comes between the map and the places.
const depth = (id: string) => (id === bookOf(id) ? 0 : id.endsWith('/index-of-places/') ? 1 : 2);

/** Turns to another page of the book that is already open. */
async function turn(id: string) {
  const { title, parts } = await load(id), from = current!, forward = depth(id) >= depth(from);
  const half = (side: string) => dialog().querySelector<HTMLElement>(`.spread .${side}`)!;
  const oldLeft = copyOf(half('left')), oldRight = copyOf(half('right')), scrolled = half('right').querySelector('.page')!.scrollTop;
  dialog().replaceChildren(...parts.map((p) => p.cloneNode(true)));
  current = id;
  document.title = title;
  showPins();
  showRecipes(dialog()); // the search is still there after reading a recipe
  if (!calm.matches) {
    // The turning sheet has a page on each side. The old page it hasn't reached yet stays put underneath.
    const front = forward ? oldRight : copyOf(half('right')), back = forward ? copyOf(half('left')) : oldLeft, under = forward ? oldLeft : oldRight;
    back.classList.add('back');
    const leaf = make('leaf', front, back), stage = makeStage(dialog().querySelector('.spread')!, under, leaf);
    box(leaf, half('right').getBoundingClientRect());
    if (forward && !half('left').offsetParent) under.remove(); // phones show one page at a time
    else box(under, half(forward ? 'left' : 'right').getBoundingClientRect());
    oldRight.querySelector('.page')!.scrollTop = scrolled;
    await play([[leaf, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], { duration: 750, easing: 'cubic-bezier(.45,.05,.3,1)', direction: forward ? 'normal' : 'reverse' }]]);
    stage.remove();
  }
  // Going back? Carry on from the link that was used, or from the shared pin it is inside.
  const links = [...dialog().querySelectorAll<HTMLElement>(`.spread a[href="${CSS.escape(from)}"]`)].flatMap((a) => [a, a.closest('details')?.querySelector('summary')]);
  const cameFrom = links.find((a) => a?.checkVisibility());
  if (cameFrom && !forward) cameFrom.focus({ preventScroll: true });
  else focusTitle();
}
/** On phones the map is wider than the page, so start with the pins in view. */
function showPins() {
  const map = dialog().querySelector<HTMLElement>('.map-window'), pins = [...(map?.querySelectorAll<HTMLElement>('.pin') ?? [])];
  if (map && pins.length) map.scrollLeft = pins.reduce((sum, pin) => sum + pin.offsetLeft, 0) / pins.length - map.clientWidth / 2;
}
const focusTitle = () => [...dialog().querySelectorAll<HTMLElement>('.spread h2')].find((h) => h.offsetParent)?.focus({ preventScroll: true });

/** Moves a book between the shelf and the reader. Closing plays the same moves backwards. */
async function move(id: string, spine: DOMRect, opening: boolean) {
  const spread = dialog().querySelector<HTMLElement>('.spread')!, shade = dialog().querySelector('.shade')!;
  const left = spread.querySelector<HTMLElement>('.left')!, li = onShelf(id)!;
  const cover = spread.querySelector<HTMLElement>('.right')!.getBoundingClientRect(), centre = cover.top + cover.height / 2;
  const front = () => { const f = make('front', document.createTextNode(spread.dataset.cover!)); return f; };

  // The flying book: its spine, with the front cover folded back behind the right-hand edge.
  const grow = cover.height / spine.height, copy = li.querySelector('.book')!.cloneNode(true) as HTMLElement, face = front();
  copy.removeAttribute('href');
  const spineFace = make('', copy), flyer = make('flyer', spineFace, face);
  flyer.style.cssText = `${li.getAttribute('style')};--u:${(li.offsetHeight / Number(li.style.getPropertyValue('--h'))) * grow}px`;
  spineFace.style.height = '100%';
  face.style.width = `${cover.width}px`;
  box(flyer, { left: cover.left - spine.width * grow, top: cover.top, width: spine.width * grow, height: cover.height });

  // The cover that swings open. Its other side is the left-hand page.
  const inside = copyOf(left);
  inside.classList.add('back');
  const leaf = make('leaf', front(), inside);
  box(leaf, cover);

  const stage = makeStage(spread, flyer);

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
  clearSearch();
  showRecipes(dialog());
  if (dialog().open) dialog().close();
  dialog().showModal();
  current = id;
  document.title = title;
  li?.classList.add('out');
  showPins();
  if (animate && li && spine && !calm.matches) await move(id, spine, true);
  // Start at the title, so screen readers read it and the keyboard carries on from there.
  focusTitle();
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
      if (current && id && bookOf(id) === bookOf(current)) await turn(id);
      else {
        if (current) await close();
        if (id) await open(id, true);
      }
    } catch { location.reload(); } // for example, no connection: let the browser show the page itself
    busy = false;
  });
}

function putBack() {
  if (!current && !busy) return;
  if (history.state?.steps) history.go(-history.state.steps); // straight back to the shelf, past any pages turned
  else { history.pushState(null, '', '/'); sync(); }
}

export function startBooks() {
  shelfTitle = document.querySelector('h1')!.textContent!;
  watchSettings(dialog());
  watchRecipes(dialog());
  const shelfBook = (event: Event) => (event.target as Element).closest('a.book')?.getAttribute('href');

  document.querySelectorAll('.shelf').forEach((shelf) => {
    shelf.addEventListener('click', (event) => {
      const e = event as MouseEvent, id = shelfBook(e);
      if (!id || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // new tabs still work
      e.preventDefault();
      if (busy) return;
      history.pushState({ steps: 1 }, '', id);
      sync();
    });
    // Get the book ready as soon as someone reaches for it.
    for (const reach of ['pointerover', 'focusin']) shelf.addEventListener(reach, (e) => { const id = shelfBook(e); if (id) load(id).catch(() => {}); });
  });

  dialog().addEventListener('click', (e) => {
    const target = e.target as Element;
    dialog().querySelectorAll<HTMLDetailsElement>('.pin[open]').forEach((list) => { if (!list.contains(target)) list.open = false; });
    const link = target.closest('a'), path = link?.getAttribute('href');
    if (path && current && !link!.matches('.put-back') && path.startsWith('/books/') && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
      e.preventDefault();
      if (busy || path === current) return;
      if (history.state?.previous === path) history.back();
      else { history.pushState({ steps: history.state?.steps ? history.state.steps + 1 : 0, previous: current }, '', path); sync(); }
      return;
    }
    if (target.closest('.put-back')) { e.preventDefault(); putBack(); }
    else if (!busy && !target.closest('.spread')) putBack();
  });
  dialog().addEventListener('pointerover', (e) => { const path = (e.target as Element).closest('.spread a')?.getAttribute('href'); if (path?.startsWith('/books/')) load(path).catch(() => {}); });
  dialog().addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    const list = dialog().querySelector<HTMLDetailsElement>('.pin[open]'); // a shared pin's list closes first
    if (list) { list.open = false; list.querySelector('summary')!.focus(); } else if (!emptyBox(dialog(), e.target)) putBack();
  });
  dialog().addEventListener('cancel', (e) => { e.preventDefault(); putBack(); });
  addEventListener('popstate', sync);

  // Arriving straight at a book's own address: it is already open.
  const id = wanted();
  if (id && dialog().open) {
    pages.set(id, Promise.resolve({ title: document.title, parts: [...dialog().children].map((p) => p.cloneNode(true)) }));
    open(id, false);
  }
}
