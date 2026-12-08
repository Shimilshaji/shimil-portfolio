// One blog post as a card: rounded photo (or a typographic panel when the post has no cover),
// category, title, meta line. The whole card links to the post.
import { postMetaLine } from "../../wix/blog/posts";
import { postHref } from "../../links";
import { imgAttrs } from "../../wix/media";
import type { PostSummary } from "../../wix/blog/types";

export default function PostTile({ post, category, size = "md", delay = 0, lag, headingLevel = 3 }: { post: PostSummary; category?: string; size?: "lg" | "md"; delay?: number; lag?: number; /** 2 where the cards sit right under the page H1 (the blog page). */ headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const img = imgAttrs(post.coverUrl, size === "lg" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 100vw", 10 / 16);
  return (
    <a href={postHref(post.slug)} className="reveal group flex flex-col text-foreground no-underline" style={{ ["--d" as string]: `${delay}ms` }} data-lag={lag}>
      <div className={`zoom-in relative overflow-hidden rounded-lg bg-secondary ${size === "lg" ? "aspect-[16/10]" : "aspect-[16/10]"}`}>
        {"src" in img ? (
          <img {...img} alt={post.coverAlt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="relative flex h-full w-full items-end overflow-hidden p-6" aria-hidden="true">
            <svg className="absolute -right-10 -top-10 h-56 w-56 text-border" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="100" cy="100" r="90" /><circle cx="100" cy="100" r="55" /><circle cx="45" cy="160" r="5" fill="white" /><circle cx="160" cy="62" r="5" fill="white" />
            </svg>
            <span className={`relative font-extrabold leading-none tracking-tight text-foreground ${size === "lg" ? "text-[56px]" : "text-[40px]"}`}>{category || "Article"}</span>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
        {category && <span className="font-semibold uppercase tracking-[0.12em]">{category}</span>}
        {postMetaLine(post) && <time dateTime={post.dateISO}>{postMetaLine(post)}</time>}
      </div>
      <Heading className={`mt-2 font-bold leading-snug transition-opacity group-hover:opacity-70 ${size === "lg" ? "text-[26px]" : "text-[20px]"}`}>{post.title}</Heading>
      {post.excerpt && <p className="mt-2 line-clamp-2 text-[15px] text-muted-foreground">{post.excerpt}</p>}
      {post.authorName && <p className="mt-3 text-[14px] font-semibold">{post.authorName}</p>}
    </a>
  );
}
