# Portfolio · Álvaro Garzón

Personal portfolio built with [Astro](https://astro.build) and [GSAP](https://gsap.com).

- **Oval timeline**: scroll (or use ← / → keys, the arrow buttons, or click a point) to travel through projects and work experience.
- **Evolution walker**: original SVG silhouettes, from early hominid to a developer with a laptop, walk forwards or backwards with the scroll.
- **Contact form**: sends an email through EmailJS. Visitors can also record a video message (max 30 s) with their camera; the clip is uploaded to Cloudinary and its link is added to the email.
- **CV download**: unlocked by clearing a tiny mahjong board in the header modal.

## Content

All projects and experience live in [`src/data/timeline.json`](src/data/timeline.json).
Projects are ordered by their end date (`date`), experience by `start`. Entries with
`"estimatedDate": true` have an approximate date and show a `≈` on their card.
Project screenshots go in `src/assets/projects/` and are referenced by file name.

## Development

```bash
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build     # static site in dist/
```

## Environment

Copy `.env.example` to `.env` and fill in the EmailJS keys (same names as the old React app):

```
REACT_APP_SERVICE_ID=
REACT_APP_TEMPLATE_ID=
REACT_APP_PUBLIC_KEY=
```

Video messages are optional. They need a free Cloudinary account with an **unsigned upload preset**
(Settings → Upload → Upload presets; set resource type to video and a max file size of ~10 MB):

```
PUBLIC_CLOUDINARY_CLOUD_NAME=
PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

Without them the video option is hidden in the production build (it still shows in `npm run dev`).

## Deploy

Same as before: GitHub Pages from the `gh-pages` branch.

```bash
npm run deploy    # astro build + push dist/ to gh-pages (includes .nojekyll)
```
