// Every in-site link on the GitHub Pages build goes through here, so the /shimil-portfolio/ base
// path is applied once. Each post is a static page built from Wix at build time; category and tag
// lists are query-string filters on the blog page (GitHub Pages serves files only).
export const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
export const page = (path = "") => `${BASE}${path.replace(/^\//, "")}`;
export const postHref = (slug: string) => `${BASE}blog/${encodeURIComponent(slug)}/`;
export const categoryHref = (slug: string) => `${BASE}blog/?category=${encodeURIComponent(slug)}`;
export const tagHref = (slug: string) => `${BASE}blog/?tag=${encodeURIComponent(slug)}`;
