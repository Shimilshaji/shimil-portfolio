# Shimil Shaji — portfolio (Wix Headless, Astro)

Live: https://headless-naewlijoczw-shimilshaji9-140c.wix-site-host.com
Dashboard: https://manage.wix.com/dashboard/254f41e0-b1a1-456c-a36f-152963f04cc1

## What's where
- `src/pages/` — pages: home (`index.astro`), `about.astro`, the blog (`blog.astro`, `blog/[...slug].astro`, `blog/category/[slug].astro`, `blog/tag/[slug].astro`). These run on the server (Wix hosting) and read the blog from Wix.
- `src/wix/` — the Wix data layer (blog posts, categories, tags, authors, likes, comments, images). Wix runs the backend; there is no separate server to deploy.
- `src/hooks/blog/` — React hooks over that data layer.
- `src/components/` — the blog feed (`blog/ShimilFeed.tsx`), the post card (`site/PostTile.tsx`) and the shipped blog body/comments/like components.
- `src/layouts/SiteLayout.astro` — header, footer, menu.
- `src/scripts/motion.ts` — the scroll animations (smooth scroll, staggered card trail, parallax, tilt, grow).
- `src/styles/global.css` — the theme (colours, font, radius) and animation styles.
- `src/data/media.json` — your photos, logos and reels, stored in the site's Wix Media.
- `public/` — the CV PDF, favicon and the Google verification file.
- `wix.config.json` — which Wix site this project belongs to.

## Run and publish
Needs Node 22.12+ and a Wix login.

```bash
npm install
npx @wix/cli login
npx @wix/cli env pull      # recreates .env.local (left out of this zip)
npx @wix/cli dev           # local preview at http://localhost:4321
npx @wix/cli build
npx @wix/cli release       # publishes to the live site
```

Blog posts are written in the Wix dashboard (Blog → Posts); they appear on the site without a re-release.
