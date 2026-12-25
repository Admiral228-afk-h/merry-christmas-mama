# Merry Christmas, Mama

A one-page Christmas card website made with love for Mama.

## Live site

Open the card at **https://admiral228-afk-h.github.io/merry-christmas-mama/**.

The `main` branch holds the source. A GitHub Actions workflow builds the site and publishes it to GitHub Pages.

## What is inside

- A warm hero with an arched Christmas illustration, soft snowfall and a music-box carol.
- A heartfelt letter for Mama with a wax seal.
- A responsive layout for phones and desktops, with reduced-motion support.
- Plain HTML, CSS and JavaScript built with Vite. No accounts, database or API keys.

## Run locally

```sh
bun install
bun run dev
```

Open the URL printed by Vite.

## Build

```sh
bun run build
bun run preview
```

The build output is in `dist/`. The files can be hosted on any static host.

## Project files

- `index.html` — page content and Google Fonts links.
- `src/style.css` — colors, typography, layout and motion.
- `src/main.js` — snowfall and the music-box carol.
- `public/` — illustration, noise texture and favicon.
- `worker/index.js` and `deploy.json` — optional Freebuff Sites setup.
- `.github/workflows/pages.yml` — GitHub Actions workflow for the live GitHub Pages site.

The fonts are Cormorant Garamond, Manrope and Pinyon Script, loaded from Google Fonts.
