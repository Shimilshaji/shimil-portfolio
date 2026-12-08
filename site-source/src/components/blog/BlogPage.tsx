// The blog page on GitHub Pages: reads ?category= or ?tag= from the address, resolves it on Wix,
// and mounts the feed filtered to it. An unknown slug shows a not-found message.
import { useEffect, useState } from "react";
import ShimilFeed from "./ShimilFeed";
import { fetchCategoryBySlug, fetchTagBySlug } from "../../wix/blog/taxonomy";
import type { BlogCategory, BlogTag } from "../../wix/blog/types";
import { page } from "../../links";

type State =
  | { kind: "loading" }
  | { kind: "all" }
  | { kind: "category"; category: BlogCategory }
  | { kind: "tag"; tag: BlogTag }
  | { kind: "missing" }
  | { kind: "error" };

export default function BlogPage() {
  const [state, setState] = useState<State>({ kind: "loading" });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cat = q.get("category");
    const tag = q.get("tag");
    if (cat) {
      fetchCategoryBySlug(cat).then((c) => setState(c ? { kind: "category", category: c } : { kind: "missing" })).catch(() => setState({ kind: "error" }));
    } else if (tag) {
      fetchTagBySlug(tag).then((t) => setState(t ? { kind: "tag", tag: t } : { kind: "missing" })).catch(() => setState({ kind: "error" }));
    } else setState({ kind: "all" });
  }, []);

  useEffect(() => {
    if (state.kind === "category") document.title = `${state.category.title || state.category.label} | Shimil Shaji`;
    if (state.kind === "tag") document.title = `${state.tag.label} | Shimil Shaji`;
  }, [state]);

  const header = (eyebrow: string, title: string, lede?: string) => (
    <header className="pt-14 pb-10 text-center md:pt-20">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-[44px] font-extrabold md:text-[64px]">{title}</h1>
      {lede && <p className="mx-auto mt-5 max-w-xl text-[18px] text-muted-foreground">{lede}</p>}
    </header>
  );

  if (state.kind === "loading") return header("The blog · SEO, ads, Instagram and AI tools", "Ideas, insights & digital growth");
  if (state.kind === "missing")
    return (
      <>
        {header("Blog", "This list doesn't exist")}
        <p className="text-center"><a href={page("blog/")} className="font-semibold text-foreground underline">See all articles</a></p>
      </>
    );
  if (state.kind === "error")
    return (
      <>
        {header("Blog", "Ideas, insights & digital growth")}
        <p role="alert" className="text-center text-destructive">The articles couldn't load right now. Please refresh the page to try again.</p>
      </>
    );
  if (state.kind === "category")
    return (
      <>
        {header("Blog category", state.category.label, state.category.description || undefined)}
        <ShimilFeed key={state.category.id} initialCategoryId={state.category.id} emptyMessage="No posts in this category yet." />
      </>
    );
  if (state.kind === "tag")
    return (
      <>
        {header("Tagged", state.tag.label)}
        <ShimilFeed key={state.tag.id} initialTagId={state.tag.id} emptyMessage="No posts with this tag yet." />
      </>
    );
  return (
    <>
      {header("The blog · SEO, ads, Instagram and AI tools", "Ideas, insights & digital growth", "Read practical notes on SEO, digital marketing, Instagram, AI tools and technology, from campaigns I run every week.")}
      <ShimilFeed />
    </>
  );
}
