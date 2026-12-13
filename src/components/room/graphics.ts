import { RESUME_DATA } from "@/data/resume-data";
import { editions, issueDate, type Story } from "./editions";
import { texture } from "./kit";

const images = new Map<string, Promise<HTMLImageElement>>();
function image(url: string) {
  if (!images.has(url)) {
    const img = new Image();
    img.src = url;
    images.set(
      url,
      img.decode().then(() => img),
    );
  }
  return images.get(url);
}

function inscription(
  ctx: CanvasRenderingContext2D,
  text: string,
  max: number,
  size: number,
  height: number,
  face: string,
) {
  for (let s = size; s >= 16; s -= 2) {
    ctx.font = `700 ${s}px ${face}`;
    const lines = [""];
    for (const word of text.split(" ")) {
      const phrase = `${lines.at(-1)} ${word}`.trim();
      if (ctx.measureText(phrase).width > max) lines.push(word);
      else lines[lines.length - 1] = phrase;
    }
    if (lines.length * s * 1.05 <= height) return { lines, step: s * 1.05 };
  }
  return { lines: [text], step: 16 };
}
export async function bookCover(story: Story) {
  const art = await image("/images/editions.webp");
  const i = editions.indexOf(story.slug);
  return texture(768, 1100, (c) => {
    c.fillStyle = "#f8eed8";
    c.fillRect(0, 0, 768, 1100);
    c.fillStyle = "#242b2c";
    c.font = "bold 25px monospace";
    c.fillText("paraz.in", 53, 66);
    c.textAlign = "right";
    c.fillText(issueDate(story.date), 713, 66);
    c.textAlign = "left";
    c.fillRect(53, 92, 658, 3);
    const title = inscription(c, story.title, 662, 86, 293, "Georgia");
    c.textBaseline = "top";
    title.lines.forEach((line, n) => {
      c.fillText(line, 50, 119 + n * title.step);
    });
    if (i >= 0)
      c.drawImage(
        art,
        (i % 3) * 418 + 3,
        Math.floor(i / 3) * 313.5 + 4,
        412,
        305,
        0,
        429,
        768,
        563,
      );
    else {
      c.fillStyle = "#df6039";
      c.fillRect(0, 429, 768, 563);
    }
    c.fillStyle = "#242b2c";
    c.font = "bold 36px Georgia";
    c.fillText("Paras Sharma", 53, 1029);
    c.fillStyle = "#ec5928";
    c.fillRect(663, 1023, 44, 44);
    c.fillStyle = "#262528";
    c.fillRect(671, 1034, 6, 11);
    c.fillRect(692, 1034, 6, 11);
    const bind = c.createLinearGradient(0, 0, 54, 0);
    ["#28221975", "#ffffff69", "#36291c38", "#ffffff00"].forEach((color, j) => {
      bind.addColorStop(j / 3, color);
    });
    c.fillStyle = bind;
    c.fillRect(0, 0, 54, 1100);
  });
}
export async function badge(index: number) {
  const job = RESUME_DATA.work[index];
  const portrait = await image("/paraz.png");
  const accent = ["#e6612e", "#16715c", "#335bb5", "#80518f"][index];
  return texture(768, 1000, (c) => {
    c.fillStyle = "#fff9eb";
    c.fillRect(0, 0, 768, 1000);
    c.fillStyle = accent;
    c.fillRect(0, 0, 768, 155);
    c.fillStyle = "#fff";
    c.font = "bold 47px sans-serif";
    c.fillText("paraz.in", 52, 99);
    c.font = "bold 30px monospace";
    c.textAlign = "right";
    c.fillText(job.period, 709, 96, 361);
    c.textAlign = "left";
    c.fillStyle = "#151b20";
    c.font = "bold 78px sans-serif";
    c.fillText("Paras Sharma", 47, 270);
    const edge = Math.min(portrait.width, portrait.height);
    c.drawImage(
      portrait,
      (portrait.width - edge) / 2,
      (portrait.height - edge) / 2,
      edge,
      edge,
      53,
      321,
      340,
      340,
    );
    c.fillStyle = accent;
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 9; x++)
        if ((x * 3 + y * 7 + index) % 9 < 4) {
          c.beginPath();
          c.arc(465 + x * 28, 335 + y * 28, 9, 0, 7);
          c.fill();
        }
    c.fillStyle = "#151b20";
    inscription(c, job.company, 661, 61, 68, "sans-serif");
    c.fillText(job.company, 50, 748, 665);
    c.font = "500 36px sans-serif";
    c.fillText(job.title, 52, 804, 662);
    c.fillStyle = accent;
    c.fillRect(52, 848, 664, 5);
    c.font = "bold 31px monospace";
    c.fillText(`STUDIO  /  ${String(index + 1).padStart(2, "0")}`, 52, 936);
    for (let n = 0; n < 41; n++)
      c.fillRect(388 + 8 * n, 889, ((n * 11) % 5) + 1, 57);
  });
}
export function reverse(
  view: Extract<import("./editions").ExhibitView, { kind: "pass" | "volume" }>,
) {
  const book = view.kind === "volume",
    paper = book ? "#18473f" : "#1d2939";
  const text = book
    ? view.story.description
    : RESUME_DATA.work[view.index].description;
  return texture(768, 1056, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 768, 1056);
    c.fillStyle = "#f9efda";
    c.font = "bold 32px monospace";
    c.fillText(
      book ? "PARAZ.IN   /   WRITING" : "PARAZ.IN   /   EXPERIENCE",
      64,
      99,
    );
    c.fillRect(64, 147, 640, 3);
    const { lines, step } = inscription(c, text, 638, 51, 642, "Georgia");
    c.textBaseline = "top";
    lines.forEach((line, i) => {
      c.fillText(line, 64, 213 + i * step);
    });
    c.fillStyle = "#ff872f";
    c.fillRect(64, 904, 640, 4);
    c.font = "bold 36px sans-serif";
    c.fillStyle = "#fff5e4";
    c.fillText(
      book ? issueDate(view.story.date) : RESUME_DATA.work[view.index].company,
      64,
      950,
    );
  });
}
