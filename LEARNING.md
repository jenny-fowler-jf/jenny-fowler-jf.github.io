# What I've learned

Short notes from building this website.

## Setting up

- **Git** records the history of a project on my computer. **GitHub** is a website that stores a copy.
- **Node.js** runs the tools that build the site. **npm** comes with it and downloads those tools.
- **Astro** turns my Markdown files into web pages.
- `node_modules` is a big folder of downloaded tools. It stays out of Git because `npm install` can recreate it.

## Commands I've used

| Command | What it does |
|---|---|
| `winget install --id OpenJS.NodeJS.LTS -e` | Installed Node.js |
| `git --version` | Checked that PowerShell can find Git |
| `git config --global user.name` and `user.email` | Told Git what to stamp on my commits |
| `cd` and a folder | Moved PowerShell into that folder |
| `git init -b main` | Turned the folder into a repository |
| `git status` | Shows what Git can see. It never changes anything, so it's always safe to run |
| `git add .` | Chose everything in this folder for the next commit |
| `git commit -m "message"` | Saved a snapshot with a message |
| `git add` and a file name | Chose just that file for the next commit |
| `git log --oneline` | Listed my commits, newest first. Press **Q** if it opens in a viewer |
| `git push` | Sent my commits to GitHub, which publishes them |
| `Copy-Item` | Made a copy of a template with a new name |

## Git words

- A **repository** is a project folder with its history attached. The history lives in a hidden `.git` folder.
- A **commit** is a saved snapshot, with a message saying what changed.
- **Staging** (`git add`) means choosing what goes in the next commit.
- A **branch** is a line of work. My website is built from the one called `main`.
- `.gitignore` lists what Git should leave out.
- **Pushing** means uploading my commits from my laptop to GitHub.
- A **remote** is the online copy my laptop pushes to. Mine is called `origin`.
- **GitHub Actions** is a robot helper. When I push, it follows `.github/workflows/publish.yml` to build and publish my site.
- **GitHub Pages** is the free service that shows my site to visitors.
- My commits use GitHub's private noreply address, so my real email isn't shown.

## Problems I've solved

- **"git is not recognized":** PowerShell only reads its list of programs when it opens. Opening a new window fixes it.
- **I pushed, but nothing changed online:** my files were staged but not committed, so there was nothing to send.
  `git status` shows this. Green files still need a commit, and "ahead of 'origin/main'" means I still need to push.

## How the books open

- Each book has its own web address, such as `/books/swimming/`. A small **script** (a program that runs in the browser)
  plays the animation and updates the address, so the back button puts the book back.
- Some people ask their computer for less movement. For them, the book opens straight away without the animation.

## Adding my own content

- Each book and reading entry is a **Markdown** file: plain text with simple marks, such as `##` for a heading.
- The settings between the two `---` lines are called **frontmatter**. My words go underneath.
- To add something, I copy the `_template.md` file in the same folder. Files starting with `_` never show on the site.
- `importance` sets the order of books on a shelf. `draft: true` hides a book from the site, but its file is still public on GitHub.
- I can check my changes at `http://localhost:4321` before anyone else sees them.

## The atlas

- **Latitude** is how far north or south a place is, and **longitude** is how far east or west. South and west are minus numbers.
- A flat map has to stretch a round world. The rule for doing that is called a **projection**.
- Photos can hide details inside the file, such as where they were taken. `npm run clean-photos` removes them.

## The recipe book

- A **list** in the settings has one item on each line, after two spaces and a dash. Each ingredient is one item.
- A **tag** is a short label, such as Sweet or Main, that groups recipes. Cuisine tags make themselves from my files.
- Two tags of the same kind show more recipes (Main *or* Side). Tags of different kinds show fewer (Main *and* Turkish).
- The search runs in the visitor's browser, on words already in the page. It needs no database, and nobody sees what was typed.

## Seasonal decorations

- **YAML** (`.yaml`) files hold settings as simple `name: value` lines. Spaces at the start of a line matter.
- The website is built once, but the visitor's browser checks the date. That's how decorations can change without a new commit.
- Adding `?decorations=autumn` to an address passes it a small instruction, called a **query**. It only affects what I see.

## Branches and pull requests

- A new **branch** lets me save work beside `main` without changing the live website. `git switch -c name` makes one, and `git switch main` goes back.
- A **pull request** is a page on GitHub that shows what a branch would change, so I can look it over first.
- **Merging** the pull request adds the branch to `main`, and that publishes the website.
- After merging, `git pull` brings the new `main` down to my laptop.

## Final checks

- **Accessibility** means everyone can use the site, including people who use a keyboard, a screen reader or larger text.
- **Contrast** compares the lightness of words and their background. Normal-sized text needs at least 4.5 to 1.
- A **404** is the web's number for "page not found". `src/pages/404.astro` is what my site shows.
- An **alias** is a nickname for a folder. `@theme` means whichever theme `site.yaml` chooses.

## The sun

- **Azimuth** is the sun's compass direction. **Elevation** is its height above the horizon.

## 3D rendering

The room was built as a 3D scene, then **rendered**: the computer worked out how light would bounce around it, a bit like
taking a photo of a place that doesn't exist. Rendering is slow, so it happens once on the laptop. The website only shows
the finished pictures, which keeps it quick. There are pictures for day, sunset and night, and the site picks one by the sun.
