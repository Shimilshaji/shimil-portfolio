// Build-time reads for the static GitHub Pages build: every published post, its full detail and the
// categories, fetched once per build through the shipped data layer (posts.ts, taxonomy.ts) and
// cached for every page that needs them. A failed read fails the build loudly — a deploy with an
// empty blog is worse than no deploy. New posts on Wix appear after the next build.
import { fetchPostBySlug, fetchPosts, fetchRelatedPosts } from "./posts";
import { fetchBlogCategories, fetchBlogTags } from "./taxonomy";
import type { BlogCategory, BlogTag, PostDetail, PostSummary } from "./types";

let allPosts: Promise<PostSummary[]> | null = null;
let allDetails: Promise<{ post: PostDetail; related: PostSummary[] }[]> | null = null;
let categories: Promise<BlogCategory[]> | null = null;
let tags: Promise<BlogTag[]> | null = null;

/** Every published post, newest first (pinned first), all pages of the feed. */
export function buildPosts(): Promise<PostSummary[]> {
  allPosts ??= (async () => {
    const out: PostSummary[] = [];
    let cursor: string | null | undefined;
    do {
      const page = await fetchPosts({ limit: 50, cursor: cursor ?? undefined });
      out.push(...page.posts);
      cursor = page.nextCursor;
    } while (cursor);
    if (out.length === 0) throw new Error("build-data: Wix returned no published posts");
    return out;
  })();
  return allPosts;
}

/** Every post with its body and related posts, for the static post pages. */
export function buildPostDetails(): Promise<{ post: PostDetail; related: PostSummary[] }[]> {
  allDetails ??= (async () => {
    const list = await buildPosts();
    const out = [];
    for (const s of list) {
      const post = await fetchPostBySlug(s.slug);
      if (!post) throw new Error(`build-data: post "${s.slug}" listed but not readable by slug`);
      const related = await fetchRelatedPosts(post).catch(() => []);
      out.push({ post: { ...post, authorName: post.authorName || s.authorName, authorAvatarUrl: post.authorAvatarUrl || s.authorAvatarUrl }, related });
    }
    return out;
  })();
  return allDetails;
}

export function buildCategories(): Promise<BlogCategory[]> {
  categories ??= fetchBlogCategories();
  return categories;
}

export function buildTags(): Promise<BlogTag[]> {
  tags ??= fetchBlogTags();
  return tags;
}

/** Posts with a cover photo first, keeping the feed order otherwise. */
export const coversFirst = <T extends { coverUrl: string }>(list: T[]): T[] =>
  [...list].sort((a, b) => Number(!!b.coverUrl) - Number(!!a.coverUrl));
