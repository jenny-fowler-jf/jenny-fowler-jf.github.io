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
| An object in the room | Its file in `src/content/objects` (its picture sits beside it) |
| Shelf order, and names (read out by screen readers) | `src/settings/shelves.yaml` |
| The name in the browser tab | `src/settings/site.yaml` |

**Add a book to the shelf:** copy `_template.md` in `src/content/books`, rename it, and edit the settings at the top.
The file name becomes the book's link, so leave it alone if you only want to change the title.

**Add a place:** copy `_template.md` in `src/content/places` and rename it. It gets a pin on the map, a page with a
passport stamp, and a line in the index. Search for the town's latitude and longitude, and never use a home or hotel address.
To link a book to the place where I read it, add `place: turunc` (the place's file name, without `.md`) to the book's file.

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

## The room pictures

The room was built in 3D with code and turned into pictures, so all the artwork is original. The scene is in the
`artwork` folder. You don't need it to add books or run the site.

This guide will grow as the site does.

The decorations are 3D models too. In `artwork`, `node render.mjs deco.christmas-wreath deco.christmas-wreath-night` draws one by day
and by night, and `node decorate.mjs` puts the finished pictures in `src/decorations`. `bash versions.sh` renders the garland and summer rooms, then `node publish.mjs` updates the pictures.

The atlas map is drawn by `node atlas.mjs` in the `artwork` folder. Its outlines come from
[Natural Earth](https://www.naturalearthdata.com), which is free for anyone to use.
