import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "#site/content";
import { MDXContent } from "@/components/mdx-components";
import { ReadingProgress } from "@/components/reading-progress";
import { Volume } from "@/components/room/collections";
import { stories } from "@/components/writing";
import { RESUME_DATA } from "@/data/resume-data";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

function getPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post?.published) return {};
  const url = `/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [RESUME_DATA.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export async function generateStaticParams() {
  return posts
    .filter((post) => post.published)
    .map((post) => ({ slug: post.slug }));
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post?.published) {
    notFound();
  }

  const index = stories.findIndex((s) => s.slug === slug);
  const next = stories[(index + 1) % stories.length];
  const site = RESUME_DATA.personalWebsiteUrl;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "en",
    mainEntityOfPage: `${site}/posts/${post.slug}`,
    image: `${site}/posts/${post.slug}/opengraph-image`,
    author: { "@type": "Person", name: RESUME_DATA.name, url: site },
    publisher: { "@type": "Person", name: RESUME_DATA.name, url: site },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ReadingProgress />
      <main className="shell reader">
        <header className="book-head">
          <div>
            <Link className="more" href="/posts">
              ← All writing
            </Link>
            <h1>{post.title}</h1>
            <p>
              {RESUME_DATA.name} · {formatDate(post.date)}
            </p>
          </div>
          <Volume story={stories[index]} />
        </header>
        <article className="prose prose-lg max-w-none">
          <MDXContent code={post.body} />
        </article>
        <footer className="chapter">
          <Link className="next-story" href={`/posts/${next.slug}`}>
            Next on the shelf<h2>{next.title} →</h2>
          </Link>
          <Link href={`/?book=${slug}#writing`} className="more">
            Back to the studio
          </Link>
        </footer>
      </main>
    </>
  );
}
