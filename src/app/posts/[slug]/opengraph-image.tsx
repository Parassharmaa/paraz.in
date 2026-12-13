import { ImageResponse } from "next/og";
import { posts } from "#site/content";
import { RESUME_DATA } from "@/data/resume-data";

export const alt = "Post cover";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  const title = post?.title ?? RESUME_DATA.name;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#faf9f6",
        color: "#20201f",
      }}
    >
      <div style={{ fontSize: 28, color: "#ba4318" }}>paraz.in / writing</div>
      <div
        style={{
          fontSize: title.length > 60 ? 60 : 76,
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 30, color: "#ba4318" }}>{RESUME_DATA.name}</div>
    </div>,
    size,
  );
}
