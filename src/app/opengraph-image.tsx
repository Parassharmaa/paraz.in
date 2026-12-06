import { ImageResponse } from "next/og";
import { RESUME_DATA } from "@/data/resume-data";

export const alt = `${RESUME_DATA.name} | ${RESUME_DATA.about}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
	return new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				justifyContent: "space-between",
				padding: 80,
				background: "#0a0a0a",
				color: "#fafafa",
			}}
		>
			<div style={{ fontSize: 28, color: "#a3a3a3" }}>paraz.in</div>
			<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
				<div style={{ fontSize: 96, fontStyle: "italic" }}>{RESUME_DATA.name}</div>
				<div style={{ fontSize: 36, color: "#a3a3a3" }}>
					Software engineer building agent systems and applied AI
				</div>
			</div>
		</div>,
		size,
	);
}
