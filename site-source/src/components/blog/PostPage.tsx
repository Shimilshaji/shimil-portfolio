// One article on GitHub Pages: ?slug= → usePost. Header, cover, the Ricos body, likes, tags,
// a contact band, related posts and comments. Sets the page title and description.
import { useEffect, useState } from "react";
import { usePost } from "../../hooks/blog/usePost";
import { postMetaLine } from "../../wix/blog/posts";
import RichContent from "./RichContent";
import PostLikeButton from "./PostLikeButton";
import CommentsView from "./CommentsView";
import PostTile from "../site/PostTile";
import { categoryHref, page, tagHref } from "../../links";

function Article({ slug }: { slug: string }) {
  const { post, notFound, categories, tags, related, error } = usePost({ slug });

  useEffect(() => {
    if (!post) return;
    document.title = `${post.seoTitle || post.title} | Shimil Shaji`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", post.seoDescription);
  }, [post]);

  if (notFound) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-[40px] font-extrabold">Article not found</h1>
        <p className="mt-4 text-muted-foreground">It may have been moved or unpublished.</p>
        <a href={page("blog/")} className="mt-8 inline-flex rounded-control bg-primary px-6 py-3 font-semibold text-primary-foreground no-underline">See all articles</a>
      </div>
    );
  }
  if (error && !post) return <p role="alert" className="py-24 text-center text-destructive">This article couldn't load right now. Please refresh the page to try again.</p>;
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse py-20" aria-busy="true" aria-label="Loading article">
        <div className="mx-auto h-4 w-40 rounded bg-secondary" />
        <div className="mx-auto mt-6 h-12 w-4/5 rounded bg-secondary" />
        <div className="mt-12 aspect-[16/9] rounded-lg bg-secondary" />
      </div>
    );
  }

  return (
    <article>
      <header className="pt-12 text-center md:pt-20">
        <a href={page("blog/")} className="text-[14px] font-semibold text-muted-foreground no-underline hover:text-foreground">← All articles</a>
        {categories.length > 0 && (
          <p className="eyebrow mt-8">
            {categories.map((c, i) => (
              <span key={c.id}>{i > 0 && " · "}<a href={categoryHref(c.slug)} className="text-muted-foreground no-underline hover:text-foreground">{c.label}</a></span>
            ))}
          </p>
        )}
        <h1 className="mx-auto mt-4 max-w-4xl text-[38px] font-extrabold md:text-[58px]">{post.title}</h1>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[15px] text-muted-foreground">
          {post.authorAvatarUrl && <img src={post.authorAvatarUrl} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />}
          {post.authorName && <span className="font-semibold text-foreground">{post.authorName}</span>}
          {post.authorName && postMetaLine(post) && <span aria-hidden="true">·</span>}
          <time dateTime={post.dateISO}>{postMetaLine(post)}</time>
        </p>
      </header>
      {post.coverUrl && (
        <div className="mx-auto mt-10 aspect-[16/9] max-h-[45vh] max-w-5xl overflow-hidden rounded-lg bg-secondary md:max-h-[70vh]">
          <img src={post.coverUrl} alt={post.coverAlt} className="h-full w-full object-cover" />
        </div>
      )}
      <div className="post-body mx-auto mt-12 max-w-[720px] text-[18px]">
        <RichContent content={post.richContent} fallbackParagraphs={post.paragraphs} />
      </div>
      <div className="mx-auto mt-10 max-w-[720px] border-t border-border pt-5">
        <PostLikeButton post={post} />
      </div>
      {tags.length > 0 && (
        <div className="mx-auto mt-6 flex max-w-[720px] flex-wrap gap-2">
          {tags.map((t) => <a key={t.id} href={tagHref(t.slug)} className="rounded-control bg-secondary px-4 py-1.5 text-[13px] font-semibold text-foreground no-underline hover:bg-border">{t.label}</a>)}
        </div>
      )}
      <aside className="mx-auto mt-16 max-w-[720px] rounded-lg bg-primary px-8 py-10 text-center text-primary-foreground">
        <h2 className="text-[28px] font-bold">Need a marketing plan for your brand?</h2>
        <p className="mx-auto mt-3 max-w-md text-[16px] opacity-80">I help businesses in Kerala grow with SEO, Meta and Google Ads, and content that people stop to watch.</p>
        <a href="mailto:shimilshaji9@gmail.com" className="mt-6 inline-flex items-center gap-2 rounded-control bg-background px-6 py-3 text-[15px] font-semibold text-foreground no-underline">Email Shimil <span aria-hidden="true">→</span></a>
      </aside>
      {related && related.length > 0 && (
        <aside className="mx-auto mt-20 max-w-6xl">
          <h2 className="mb-8 text-[30px] font-bold">Keep reading</h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {related.map((p, i) => <PostTile key={p.id} post={p} delay={i * 110} lag={i} />)}
          </div>
        </aside>
      )}
      {post.commentingEnabled && post.referenceId && (
        <div className="mx-auto mt-16 max-w-[720px]">
          <CommentsView referenceId={post.referenceId} />
        </div>
      )}
    </article>
  );
}

export default function PostPage() {
  const [slug, setSlug] = useState<string | null | undefined>(undefined);
  useEffect(() => setSlug(new URLSearchParams(window.location.search).get("slug")), []);
  if (slug === undefined) return null;
  if (!slug) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-[40px] font-extrabold">Pick an article</h1>
        <a href={page("blog/")} className="mt-8 inline-flex rounded-control bg-primary px-6 py-3 font-semibold text-primary-foreground no-underline">See all articles</a>
      </div>
    );
  }
  return <Article slug={slug} />;
}
