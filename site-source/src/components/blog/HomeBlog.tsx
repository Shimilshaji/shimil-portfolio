// Home page blog strip, loaded live from Wix in the browser: category pills, two large cards,
// four small ones, and a link to the full blog. Posts with a cover photo lead.
import { useBlogFeed } from "../../hooks/blog/useBlogFeed";
import PostTile from "../site/PostTile";
import { categoryHref, page } from "../../links";

export default function HomeBlog() {
  const { posts, categories, error } = useBlogFeed({ pageSize: 6 });
  const withPosts = categories.filter((c) => c.postCount > 0);
  const total = withPosts.reduce((n, c) => n + c.postCount, 0);
  const label = (ids: string[]) => categories.find((c) => ids.includes(c.id))?.label;
  const sorted = posts ? [...posts].sort((a, b) => Number(!!b.coverUrl) - Number(!!a.coverUrl)) : null;

  if (error) {
    return <p role="alert" className="mt-10 text-destructive">The latest articles couldn't load right now. <a href={page("blog/")} className="text-foreground underline">Open the blog</a></p>;
  }
  if (sorted === null) {
    return (
      <div className="mt-12 grid gap-8 text-left md:grid-cols-2" aria-busy="true" aria-label="Loading articles">
        {[0, 1].map((i) => <div key={i} className="aspect-[16/10] animate-pulse rounded-lg bg-secondary" />)}
      </div>
    );
  }
  if (sorted.length === 0) return <p className="mt-10 text-muted-foreground">New articles are on the way.</p>;

  return (
    <>
      {withPosts.length > 1 && (
        <nav aria-label="Blog categories" className="reveal mt-8 flex flex-wrap justify-center gap-2">
          <a href={page("blog/")} className="rounded-control bg-primary px-4 py-2 text-[14px] font-semibold text-primary-foreground no-underline">All</a>
          {withPosts.map((c) => (
            <a key={c.id} href={categoryHref(c.slug)} className="rounded-control bg-secondary px-4 py-2 text-[14px] font-semibold text-foreground no-underline hover:bg-border">{c.label}</a>
          ))}
        </nav>
      )}
      <div className="mt-12 grid gap-x-8 gap-y-14 text-left md:grid-cols-2">
        {sorted.slice(0, 2).map((p, i) => <PostTile key={p.id} post={p} category={label(p.categoryIds)} size="lg" delay={i * 120} lag={i} />)}
      </div>
      {sorted.length > 2 && (
        <div className="mt-14 grid gap-x-8 gap-y-14 text-left sm:grid-cols-2 lg:grid-cols-4">
          {sorted.slice(2, 6).map((p, i) => <PostTile key={p.id} post={p} category={label(p.categoryIds)} delay={i * 100} lag={i + 1} />)}
        </div>
      )}
      <a href={page("blog/")} className="mt-14 inline-flex items-center gap-2 rounded-control border border-border px-6 py-3 text-[15px] font-semibold text-foreground no-underline hover:bg-secondary">
        Show all{total > 0 ? ` (${total} articles)` : ""} <span aria-hidden="true">→</span>
      </a>
    </>
  );
}
