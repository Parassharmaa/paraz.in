import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { RESUME_DATA } from "@/data/resume-data";

export const alt = `${RESUME_DATA.name} | Software engineer in Tokyo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const studio = await readFile(
    join(process.cwd(), "src/app/studio-preview.png"),
  );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 62px",
        background: "#faf9f6",
        color: "#20201f",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 565 }}>
        <div
          style={{
            fontSize: 32,
            letterSpacing: -1,
            color: "#dd5018",
            marginBottom: 30,
          }}
        >
          paraz.in
        </div>
        <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -5 }}>
          {RESUME_DATA.name}
        </div>
        <div style={{ fontSize: 34, marginTop: 12, letterSpacing: -1 }}>
          Software engineer in Tokyo
        </div>
      </div>
      {/* biome-ignore lint/performance/noImgElement: Next OG renders the embedded PNG on the server. */}
      <img
        src={`data:image/png;base64,${studio.toString("base64")}`}
        width={500}
        height={500}
        alt="Tokyo studio"
      />
    </div>,
    size,
  );
}
