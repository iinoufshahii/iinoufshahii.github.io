# Nouf Shah — Portfolio

Personal portfolio with two modes: **Developer** (AI / GenAI engineering work) and **Creative**
(design and motion). Pull the cord at the top right to switch.

Live: https://iinoufshahii.github.io/

[![Home page in Developer mode: the name in large letters behind a pixel-art portrait](docs/home.jpg)](https://iinoufshahii.github.io/)

## Stack

Next.js 16 (static export) · React 19 · Tailwind CSS 4 · Motion · three.js · React Bits components

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

## Deploy

Every push to `main` builds the site and publishes `out/` to GitHub Pages
(`.github/workflows/deploy.yml`).

## Layout

- `app/` — page, layout, global styles
- `components/sections/` — Developer-mode sections (Hero, Projects, About, Skills, Certificates, Contact)
- `components/creative/` — Creative mode
- `components/ui/` — shared pieces (phone demos, splash, pull-cord, hover reveal…)
- `lib/` — project and creative-mode content
- `public/` — images, certificates, CV
