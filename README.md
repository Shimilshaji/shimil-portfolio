# Shimil Shaji — portfolio

Live: https://shimilshaji.github.io/shimil-portfolio/

The files at the top of this repository are the built site that GitHub Pages serves.
The source is in `site-source/` (Astro + React + Tailwind).
`wix-source/` is the Wix-hosted version of the same site (https://headless-naewlijoczw-shimilshaji9-140c.wix-site-host.com): Astro pages that run on Wix's servers, released with the Wix CLI. Its own README explains how to run and release it. The blog lives in Wix Blog and loads
in the browser, so new posts written in the Wix dashboard appear without rebuilding.

## Change the design and republish
```bash
cd site-source
npm install
npm run dev        # preview at http://localhost:4321/shimil-portfolio/
npm run build      # writes site-source/dist
```
Then copy everything in `site-source/dist/` to the top of the repository (replacing the old files,
keeping `site-source/` and this README) and push to `main`.

Write and edit blog posts in the Wix dashboard:
https://manage.wix.com/dashboard/254f41e0-b1a1-456c-a36f-152963f04cc1/blog/posts
