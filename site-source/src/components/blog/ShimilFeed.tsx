// The blog feed island: category pills (grey, the active one black — as in the reference) linking to
// the category pages, the card grid, skeletons, empty/error states and load-more.
import { useBlogFeed } from "../../hooks/blog/useBlogFeed";
import { categoryHref, page } from "../../links";
import type { BlogCategory, BlogTag, PostPage } from "../../wix/blog/types";
import PostTile from "../site/PostTile";

export default function ShimilFeed(props: {
  initialPage?: PostPage;
  initialCategoryId?: string | null;
  initialTagId?: string | null;
  initialCategories?: BlogCategory[];
  initialTags?: BlogTag[];
  emptyMessage?: string;
}) {
  const { emptyMessage = "No articles here yet. New posts are on the way.", ...opts } = props;
  const feed = useBlogFeed(opts);
  const { posts, categories, activeCategoryId, hasMore, loadMore, loadingMore, error } = feed;
  const withPosts = categories.filter((c) => c.postCount > 0);
  const label = (ids: string[]) => categories.find((c) => ids.includes(c.id))?.label;
  const pill = (active: boolean) =>
    `rounded-control px-4 py-2 text-[14px] font-semibold no-underline transition-colors ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-border"}`;

  return (
    <div>
      {withPosts.length > 1 && (
        <nav aria-label="Blog categories" className="mb-10 flex flex-wrap justify-center gap-2">
          <a href={page("blog/")} className={pill(!activeCategoryId && !feed.activeTagId)} aria-current={!activeCategoryId && !feed.activeTagId ? "page" : undefined}>All</a>
          {withPosts.map((c) => (
            <a key={c.id} href={categoryHref(c.slug)} className={pill(activeCategoryId === c.id)} aria-current={activeCategoryId === c.id ? "page" : undefined}>
              {c.label}
            </a>
          ))}
        </nav>
      )}

      {error && (
        <p role="alert" className="mx-auto max-w-xl rounded-md border border-destructive/30 px-5 py-4 text-center text-destructive">
          The articles couldn't load right now. Please refresh the page to try again.
        </p>
      )}

      {posts === null ? (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading articles">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[16/10] rounded-lg bg-secondary" />
              <div className="mt-4 h-3 w-1/3 rounded bg-secondary" />
              <div className="mt-3 h-5 w-4/5 rounded bg-secondary" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        !error && <p className="py-16 text-center text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <PostTile key={p.id} post={p} category={label(p.categoryIds)} delay={(i % 3) * 110} lag={i % 3} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-14 flex justify-center">
          <button type="button" onClick={loadMore} disabled={loadingMore} className="inline-flex items-center gap-2 rounded-control border border-border px-6 py-3 text-[15px] font-semibold transition-colors hover:bg-secondary disabled:opacity-50">
            {loadingMore ? "Loading…" : "Show more articles"} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
