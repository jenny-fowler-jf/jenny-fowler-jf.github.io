# Jenny's Bookcase

My personal website: a bookcase where each book tells you something about me.
It is built with [Astro](https://astro.build) and hosted on GitHub Pages at
<https://jenny-fowler-jf.github.io>.

## See it on your own computer

1. Open this folder in a terminal.
2. The first time only, run `npm install`.
3. Run `npm run dev`, then open <http://localhost:4321>.
4. Press `Ctrl` + `C` in the terminal to stop.

To preview another time or season, add it to the address:
`http://localhost:4321/?time=20:30&date=2026-06-21`

## Change things

| To change... | Edit... |
|---|---|
| A book | Its file in `src/content/books` |
| A book I've read, or want to | Its file in `src/content/reading` |
| A place I've been | Its file in `src/content/places` |
| A favourite recipe | Its file in `src/content/recipes` |
| An object in the room | Its file in `src/content/objects` (its picture sits beside it) |
| Shelf order, and names (read out by screen readers) | `src/settings/shelves.yaml` |
| The name in the browser tab, the description in search results, and the theme | `src/settings/site.yaml` |

**Add a book to the shelf:** copy `_template.md` in `src/content/books`, rename it, and edit the settings at the top.
The file name becomes the book's link, so leave it alone if you only want to change the title.

**Add a shelf:** add two lines to `src/settings/shelves.yaml`, such as `- id: travel` and `  name: Travel`. Then set
`shelf: travel` in at least one book. The order in that file is the order on the bookcase, from top to bottom.

**Add a place:** copy `_template.md` in `src/content/places` and rename it. It gets a pin on the map, a page with a
passport stamp, and a line in the index. Search for the town's latitude and longitude, and never use a home or hotel address.
To link a book to the place where I read it, add `place: turunc` (the place's file name, without `.md`) to the book's file.

**Add a recipe:** copy `_template.md` in `src/content/recipes` and rename it. It appears in the recipe book, with its own page.
Only `title` is needed. Anything you leave empty is simply not shown.

- `course` is `Breakfast`, `Starter`, `Main`, `Side`, `Dessert`, `Snack`, `Drink` or `Sauce`, and `taste` is `Savoury` or `Sweet`. To add another choice, edit the lists at the end of `src/lib/colours.ts`.
- `cuisine` can be anything. A new one makes its own tag.
- For more than one tag, put commas between them: `course: Starter, Side`.
- Put each ingredient on its own line, after two spaces and a dash. Visitors can search for them.
- If some text has a colon in it, put quotation marks around it: `"Sauce: 2 tbsp soy"`.
- For a recipe from a book or website, write the method in your own words, and say where it came from with `from` and `link`.

**Add a photo:** put it in the same folder as the page it belongs to, then run `npm run clean-photos` **before** committing.
This removes hidden details, such as where the photo was taken. Then write `![What the photo shows](./photo.jpg)` in the page.

**Seasonal decorations** come and go by themselves, using the visitor's date. Summer runs through August,
autumn from 22 September to 30 November, and Christmas from 1 December to 6 January.

- **Change the dates:** edit `start` and `end` in the set's `set.yaml`, such as `src/decorations/christmas/set.yaml`.
- **Turn them all off, or keep one set on:** change `show` in `src/settings/decorations.yaml`.
- **Preview one without changing anything:** add `?decorations=christmas` to the website's address. `?date=2026-10-15&time=20:00` shows any day and time.
- **Remove one decoration:** delete its `picture` and `position` lines from `set.yaml` (and `size`, if it has one).
- **Change the room itself:** `room: summer` opens the window and puts the fire out, and `room: garland` only takes the fairy lights off the bookcase. Without a `room` line, the everyday room shows.
- **Add a set:** make a folder in `src/decorations`, copy `_template.yaml` into it as `set.yaml`, and add pictures with see-through backgrounds.

**Add a book I've read:** copy `_template.md` in `src/content/reading` and rename it. It appears on the library card inside
"Tea and a Good Book", with its own page. Anything you leave out is simply not shown.

- `status` is `Reading now`, `Up next`, `Favourite` or `Finished`. The card lists them in that order.
- `finished: 2026-12-25` is optional. The card shows a blank space without it.
- When a card is full, the list carries on to another one.

**Write in a book:** type below the second `---` in its file. Leave an empty line between paragraphs. Useful Markdown:

- `**bold**` and `*italic*`
- `## A heading`
- `[words to click](https://example.com)` for a link
- `![What the picture shows](./photo.jpg)` for a picture saved beside the file. Remove hidden location data first.

You can also add `status: In progress` and `date: 2026-12-25` to the settings. They appear under the title.

**Share a book:** open it and copy the address, such as `/books/swimming/`. It opens straight at that book.

**Reorder books:** change `importance`. Higher numbers come first. Leave gaps (10, 20, 30), so a
new book can go between two others without changing them.

**Change a title's lettering:** set `font` to `classic`, `elegant`, `storybook`, `typewriter`, `handwritten`,
`modern` or `poster`, and `titleSize` to `small`, `medium` or `large`. The spine gets thicker if it needs to.

**Hide a book:** set `draft: true`. It disappears from the website, but anyone can still read the
file on GitHub.

**Move an object:** change its `position` to `above-fireplace`, `mantel`, `mantel-hook` or `hearth`. To add one, copy
`_template.md` in `src/content/objects` and put its picture beside it. Pictures with a clear background work best.
Objects show on laptops and larger screens.

## Publish a change

1. Look at it first with `npm run dev`.
2. `git switch -c a-short-name` makes a branch, so the live site stays as it is.
3. `git add .`, then `git commit -m "Say what changed"`.
4. `git push -u origin a-short-name`, then open the link it shows and create a pull request.
5. Merge the pull request. The website updates in a minute or two. The **Actions** tab on GitHub shows how it's going.
6. `git switch main`, then `git pull`, brings the new version back to the laptop.

For a small change, such as a new reading entry, it's fine to skip the branch: stay on `main`, commit, and run `git push`.

If the Actions tab shows a red cross, the live site stays as it was. Click it to read the message, which says which file to fix.

## Make a new theme

A theme is a folder in `src/themes` that decides how everything looks. The words live elsewhere, so changing theme never touches them.

1. Copy `src/themes/cottage` and give the copy a new name, such as `seaside`.
2. Set `theme: seaside` in `src/settings/site.yaml`. To go back, change it to `cottage`.
3. Change the colours at the top of `theme.css`, the lettering in `fonts.ts`, and the pictures in `pictures`.

New room pictures need the same names and shapes as the old ones, because the books are placed on top of them. This part
needs some code, so it's a good one to do with help.

## The room pictures

The room was built in 3D with code and turned into pictures, so all the artwork is original. The scene is in the
`artwork` folder. You don't need it to add books or run the site.

The decorations are 3D models too. In `artwork`, `node render.mjs deco.christmas-wreath deco.christmas-wreath-night` draws one by day
and by night, and `node decorate.mjs` puts the finished pictures in `src/decorations`. `bash versions.sh` renders the garland and summer rooms, then `node publish.mjs` updates the pictures.

The atlas map is drawn by `node atlas.mjs` in the `artwork` folder. Its outlines come from
[Natural Earth](https://www.naturalearthdata.com), which is free for anyone to use.
