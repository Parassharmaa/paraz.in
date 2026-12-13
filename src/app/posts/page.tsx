import { Bookshelf } from "@/components/room/collections";
import { stories, Writing } from "@/components/writing";
export const metadata = {
  title: "Writing",
  alternates: { canonical: "/posts" },
  description:
    "Blog posts about software engineering, side projects, and more.",
};

export default function PostsPage() {
  return (
    <main className="shell archive-page">
      <Bookshelf archive stories={stories} />
      <div className="chapter library">
        <div className="heading">
          <h2>All posts</h2>
        </div>
        <Writing />
      </div>
    </main>
  );
}
