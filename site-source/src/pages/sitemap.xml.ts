// sitemap.xml, built with the site: the main pages plus every published post from Wix, each post
// with its last-updated date. Submit https://shimilshaji.github.io/shimil-portfolio/sitemap.xml in
// Search Console (a project site can't declare it in a root robots.txt).
import type { APIRoute } from "astro";
import { buildPosts } from "../wix/blog/build-data";
import { page, postHref } from "../links";

const xmlEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async ({ site }) => {
  const posts = await buildPosts();
  const newest = posts.map((p) => p.dateISO).filter(Boolean).sort().at(-1);
  const day = (iso?: string) => (iso ? iso.slice(0, 10) : "");
  const entries: { loc: string; lastmod?: string }[] = [
    { loc: page() },
    { loc: page("about/") },
    { loc: page("blog/"), lastmod: day(newest) },
    ...posts.map((p) => ({ loc: postHref(p.slug), lastmod: day(p.dateISO) })),
  ];
  const body = entries
    .map((e) => `  <url><loc>${xmlEscape(new URL(e.loc, site).href)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml" },
  });
};
