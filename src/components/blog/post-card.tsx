import Link from "next/link";
import { formatDate, type BlogPost } from "@/content/blog";

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col justify-between gap-8 rounded-[22px] border border-ink/10 bg-paper p-7 transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_24px_40px_-28px_rgba(22,21,18,.45)]"
    >
      <div>
        <div className="label text-mute">{post.category}</div>
        <h3 className="mt-4 text-[22px] font-medium leading-snug tracking-tight">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-ink/65">
          {post.description}
        </p>
      </div>
      <div className="flex items-center justify-between text-[13px] text-mute">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>{post.readingMinutes} min read</span>
      </div>
    </Link>
  );
}
