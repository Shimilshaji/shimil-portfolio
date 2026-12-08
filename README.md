# Shimil Shaji — portfolio

Live: https://shimilshaji.github.io/shimil-portfolio/

The files at the top of this repository are the built site that GitHub Pages serves.
The source is in `site-source/` (Astro + React + Tailwind).
`wix-source/` is the Wix-hosted version of the same site (https://headless-naewlijoczw-shimilshaji9-140c.wix-site-host.com): Astro pages that run on Wix's servers, released with the Wix CLI. Its own README explains how to run and release it. The GitHub Pages site is the main one: every page of the
Wix copy carries `noindex, follow`, so only the GitHub version appears in search results.

The blog lives in Wix Blog. On GitHub Pages every post is built into its own page
(`/blog/<slug>/`) with its title, description, canonical URL and article schema in the HTML, so
search engines can index each one. The build also writes `sitemap.xml` from the post list. Likes and
comments stay live. **After publishing or editing a post in Wix, rebuild and push** (below) so the
GitHub version picks it up.

## Change the design and republish
```bash
cd site-source
npm install
npm run dev        # preview at http://localhost:4321/shimil-portfolio/
npm run build      # writes site-source/dist
```
Then copy everything in `site-source/dist/` to the top of the repository (replacing the old files,
keeping `site-source/`, `wix-source/` and this README) and push to `main`.

Submit https://shimilshaji.github.io/shimil-portfolio/sitemap.xml in Google Search Console once.

Write and edit blog posts in the Wix dashboard:
https://manage.wix.com/dashboard/254f41e0-b1a1-456c-a36f-152963f04cc1/blog/posts
