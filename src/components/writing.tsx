import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { posts } from "#site/content";
import { artwork } from "./room/editions";

export const articles = posts
  .filter((post) => post.published)
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
export const stories = articles.map(({ title, description, date, slug }) => ({
  title,
  description,
  date,
  slug,
}));
export function Writing({ limit }: { limit?: number }) {
  return (
    <div className="articles">
      {articles.slice(0, limit).map((post) => (
        <Link className="story" href={`/posts/${post.slug}`} key={post.slug}>
          <div className="story-art" style={artwork(post.slug)} />
          <div>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
          </div>
          <ArrowRight size={20} />
        </Link>
      ))}
    </div>
  );
}
