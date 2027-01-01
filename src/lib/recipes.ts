// Searching the recipe book. Everything happens in the visitor's browser.
// Words must all match. Tags of one kind widen the search (Main or Side); different kinds narrow it (Main and Turkish).
const search = { text: '', tags: new Map<string, Set<string>>() };

const split = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
/** "tomatoes" and "tomato" should find each other. */
const single = (word: string) => word.length < 4 ? word : word.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/([^s])s$/, '$1');

/** Shows the search in the open book, and the recipes that match it. */
export function showRecipes(book: HTMLElement) {
  const list = book.querySelector('.recipes');
  if (!list) return;
  const wanted = split(search.text), searching = wanted.length > 0 || [...search.tags.values()].some((tags) => tags.size);
  let found = 0;
  for (const recipe of list.querySelectorAll<HTMLElement>('li')) {
    const words = split(recipe.dataset.words!);
    const match = wanted.every((w) => words.some((word) => word.startsWith(w) || single(word) === single(w)))
      && [...search.tags].every(([group, tags]) => !tags.size || recipe.dataset[group]?.split('|').some((tag) => tags.has(tag)));
    recipe.hidden = !match;
    if (match) found++;
  }
  book.querySelector<HTMLElement>('.no-recipes')!.hidden = found > 0 || !searching;
  for (const form of book.querySelectorAll<HTMLFormElement>('.recipe-search')) {
    form.hidden = list.children.length === 0;
    const input = form.querySelector('input')!;
    if (input.value !== search.text) input.value = search.text;
    form.querySelectorAll<HTMLElement>('[data-tag]').forEach((button) => button.setAttribute('aria-pressed', String(!!search.tags.get(button.dataset.group!)?.has(button.dataset.tag!))));
    form.querySelector('[role=status]')!.textContent = `${found} ${found === 1 ? 'recipe' : 'recipes'}`;
    form.querySelector<HTMLElement>('[type=reset]')!.hidden = !searching;
  }
}

export function clearSearch() { search.text = ''; search.tags.clear(); }

/** Escape empties the search box first. Returns whether there was anything to empty. */
export function emptyBox(book: HTMLElement, target: EventTarget | null) {
  if (!(target instanceof HTMLInputElement) || !target.closest('.recipe-search') || !target.value) return false;
  search.text = '';
  showRecipes(book);
  return true;
}

export function watchRecipes(book: HTMLElement) {
  book.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.closest('.recipe-search')) { search.text = input.value; showRecipes(book); }
  });
  book.addEventListener('click', (e) => {
    const { group, tag } = (e.target as Element).closest<HTMLElement>('[data-tag]')?.dataset ?? {};
    if (!group || !tag) return;
    const tags = search.tags.get(group) ?? new Set();
    if (!tags.delete(tag)) tags.add(tag);
    search.tags.set(group, tags);
    showRecipes(book);
  });
  book.addEventListener('reset', (e) => {
    e.preventDefault();
    clearSearch();
    showRecipes(book);
    (e.target as Element).querySelector('input')?.focus(); // the button has just gone, so carry on from the box
  });
  book.addEventListener('submit', (e) => {
    if (!(e.target as Element).matches('.recipe-search')) return;
    e.preventDefault(); // the list is already up to date
    if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement).blur(); // puts the phone's keyboard away
  });
}
