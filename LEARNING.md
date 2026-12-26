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

## How the books open

- Each book has its own web address, such as `/books/swimming/`. A small **script** (a program that runs in the browser)
  plays the animation and updates the address, so the back button puts the book back.
- Some people ask their computer for less movement. For them, the book opens straight away without the animation.

## The sun

- **Azimuth** is the sun's compass direction. **Elevation** is its height above the horizon.

## 3D rendering

The room was built as a 3D scene, then **rendered**: the computer worked out how light would bounce around it, a bit like
taking a photo of a place that doesn't exist. Rendering is slow, so it happens once on the laptop. The website only shows
the finished pictures, which keeps it quick. There are pictures for day, sunset and night, and the site picks one by the sun.
