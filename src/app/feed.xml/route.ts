import { posts } from "#site/content";
import { RESUME_DATA } from "@/data/resume-data";

export const dynamic = "force-static";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function GET() {
  const base = RESUME_DATA.personalWebsiteUrl;
  const items = posts
    .filter((p) => p.published)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(RESUME_DATA.name)}</title>
<link>${base}</link>
<description>Writing on AI, agents, and side projects.</description>
<language>en</language>
<atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (p) => `<item>
<title>${esc(p.title)}</title>
<link>${base}/posts/${p.slug}</link>
<guid isPermaLink="true">${base}/posts/${p.slug}</guid>
<pubDate>${new Date(p.date).toUTCString()}</pubDate>
<description>${esc(p.description)}</description>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
