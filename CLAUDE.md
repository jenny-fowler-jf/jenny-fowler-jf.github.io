# Jenny's Bookcase: notes for Claude

A photorealistic bookcase website for Jenny. Astro, static, on GitHub Pages at
https://jenny-fowler-jf.github.io (repository `jenny-fowler-jf.github.io`).

## Working with Jenny
- Jenny is new to GitHub, and learning it is a main goal. Jenny runs the main Git and GitHub steps.
  Give one step at a time, say what they should see, and explain each new idea in plain English.
- Show the result at the end of each stage, ask what to change, and wait for an OK.
- Ask before anything that affects the look, the content or what becomes public. Make small technical choices and say so briefly.
- Never invent facts about Jenny. Mark gaps as **PLACEHOLDER**. Keep Jenny's wording; ask before changing it.
- Keep LEARNING.md and README.md up to date, in plain English.

## Privacy
- The repository is public, including drafts and history. Remind Jenny before the first push.
- Ask before creating the repository or publishing anything. Commits use GitHub's noreply address.
- Remove location data from photos before they are committed. Never commit the Inspiration folder.
- No tracking, database, paid services or online map service. Original artwork only.

## Structure
- `src/content/books/*.md`: one file per shelf book. `src/content/objects/*.md`: room objects, with pictures beside them.
- `src/content/reading/*.md`: books Jenny has read. `LibraryCard.astro` lists them inside the shelf book with `contains: library-card`, and `src/pages/books/[slug]/[entry].astro` gives each one a page. Moving between pages of one book turns a page.
- `src/content/places/*.md`: one file per place. `Atlas.astro` pins them to a map inside the shelf book with `contains: atlas`; `[entry].astro` also makes the place pages and the index. `src/lib/atlas.ts` turns latitude and longitude into a spot, groups close pins, and is shared with `artwork/atlas.mjs`, which draws `atlas-map.webp` from Natural Earth outlines. A reading entry's `place:` links the two books.
- `src/content/recipes/*.md`: favourite recipes, in the shelf book with `contains: recipes`. Only `title` is required. `RecipeSearch.astro` is written twice (left page, and above the list on phones); `src/lib/recipes.ts` searches in the browser and keeps both in step. Course and taste choices are in `src/lib/colours.ts`; cuisines are free text. Methods from books or websites must be in Jenny's own words, with a credit.
- `src/decorations/<set>/set.yaml`: seasonal sets with dates, pictures and positions. `src/settings/decorations.yaml` forces one on or turns all off. `src/lib/decoration-sets.ts` reads and checks them at build time, `src/lib/decorations.ts` picks one in the browser, and `src/themes/cottage/decorations.css` says where each position is. Models: `artwork/src/decorations.js`.
- `scripts/clean-photos.mjs` (`npm run clean-photos`): removes hidden details from photos in `src/content`. Run it before any photo is committed.
- `_template.md` in each content folder is a commented starting point. Files starting with `_` are ignored.
- `src/settings/`: shelf names and order, site title and description, and which theme to use. `@theme/` in imports and CSS means the chosen folder in `src/themes` (set up in `astro.config.mjs`), so never write `themes/cottage` in a component.
- `src/pages/404.astro`: shown for addresses that don't exist.
- `src/themes/cottage/`: colours, fonts, room layout and `pictures/`. Content only uses colour *names*; the theme defines them.
- `artwork/`: the 3D scene behind the pictures. Not needed to build the site. `src/layouts.js` holds the room's sizes and is shared with the website, so books line up with the shelves. `node render.mjs laptop.day` renders (slow), `node paint.mjs` makes the lake and flames, `node publish.mjs` creates the final pictures. To redo a small area, render `job@left,top,width,height` and run `node patch.mjs`.
- `src/pages/settings.astro`, `src/components/SettingsBook.astro` and `src/lib/preferences.ts`: the settings book. It opens exactly like every other book, at `/settings/`. Add future settings there.
- `src/components/OpenBook.astro` and `src/lib/open-book.ts`: opening books. The address decides which book is open. Every book page is the full room with that book open, so links, the back button and visitors without JavaScript all work. The bookcase fetches that page and animates it.
- `src/lib/arrange.ts`: places books on rows, shared by the build and the browser. `src/lib/sun.ts`: Lake District sun from the visitor's clock.
- `src/content.config.ts`: checks settings and gives friendly errors.

## Decisions
- Look: photorealistic, light and airy, like a Pinterest interior. Jenny agreed to 3D-rendered pictures in place of SVG drawings. Antique pine, neutral walls, pale stone, greens and blues for the seat and rug.
- The view is an imagined Lake District lake, facing south-west. Never ask for a visitor's location.
- Visitors choose Jenny's order, A to Z, or By colour in the settings book, always at the end of the last shelf. Sorting stays within each shelf.
- Unnamed filler books keep shelves full; they are hidden from screen readers and are not links.
- Everything Jenny reads lives inside "Tea and a Good Book", never as separate shelf books.
- Every place lives inside "Places I've Explored". The map's page fold falls in the Atlantic so it never hides Europe. Phones get a map that slides sideways, and the index lists every place in words.
- Decorations are a separate layer behind the books, so they never cover a title or block a click. Dates follow the visitor's clock and can cross New Year. If sets overlap, the one that began most recently shows. Phones show only the bookcase-top decoration. A set can also swap the room picture with `room:` (`garland` or `summer`), because fairy lights, fire and window are part of the render. Room pictures are `room-<layout>-<time>[-<version>].webp`, and `Room.astro` writes the CSS that picks one. Jenny wants garlands or bunting to replace the bookcase fairy lights, never sit with them.
- Adding or moving content must never need a code change.
- No visible labels on the bookcase or shelves. Names stay as hidden headings for screen readers.
- Three layouts: phones and squarish screens show only the bookcase; laptops show the fireplace and bookcase; screens from 1700px wide add the window seat. Jenny's laptop shows pages at about 1280 x 600, so always check that size.
- Three rows fit the window. More rows scroll past while the room stays still.
- Each book can choose its own `font` and `titleSize`. Fonts are defined in `src/themes/cottage/fonts.ts`.
- Titles must stay readable at every time of day. Respect reduced motion and keyboard use.

## Stages
1 room and bookcase, first commit · 2 publish · 3 opening books · 4 content, ordering, library card ·
5 atlas · 6 seasonal decorations · 7 phone, accessibility, final checks
