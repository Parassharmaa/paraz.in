import { seeded, texture } from "./kit";
export function codeScreen() {
  const random = seeded();
  const screen = texture(768, 452, (c) => {
    c.fillStyle = "#142634";
    c.fillRect(0, 0, 768, 452);
    c.fillStyle = "#223646";
    c.fillRect(0, 0, 768, 45);
    c.fillRect(0, 0, 132, 452);
    for (const [i, color] of ["#fe7359", "#ffbf4a", "#40d993"].entries()) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(24 + i * 24, 22, 7, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#fbf5e1";
    c.font = "bold 24px monospace";
    c.fillText(">_ kumoba", 155, 32);
    for (let i = 0; i < 14; i++) {
      c.fillStyle = "#738e98";
      c.fillRect(22, 63 + i * 26, 75 * random() + 24, 6);
      let x = 160 + (i % 4) * 18;
      for (let j = 0; j < 2 + random() * 5; j++) {
        c.fillStyle = ["#4bead3", "#b6d5fa", "#ff9565", "#f9d97a"][
          Math.floor(random() * 4)
        ];
        const w = 34 + random() * 70;
        c.fillRect(x, 65 + i * 26, w, 9);
        x += w + 14;
      }
    }
  });
  return screen;
}
export function keyboardTexture() {
  const legends = texture(896, 320, (c) => {
    c.clearRect(0, 0, 896, 320);
    c.font = "bold 22px monospace";
    c.fillStyle = "#273144";
    c.textAlign = "center";
    [
      " 1234567890-=⌫",
      " QWERTYUIOP[]|",
      " ASDFGHJKL;  ↲",
      " ZXCVBNM,./ ↑ ",
      " ⌘  ⌥     ← ↓→",
    ].forEach((row, i) => {
      [...row].forEach((ch, j) => {
        c.fillText(ch, j * 64 + 32, i * 64 + 36);
      });
    });
  });
  return legends;
}
export function phoneTexture() {
  return texture(384, 768, (c) => {
    const bg = c.createLinearGradient(0, 0, 260, 736);
    bg.addColorStop(0, "#202743");
    bg.addColorStop(0.7, "#5972ba");
    bg.addColorStop(1, "#ebb079");
    c.fillStyle = bg;
    c.fillRect(0, 0, 384, 768);
    c.fillStyle = "#fff";
    c.font = "500 36px sans-serif";
    c.textAlign = "center";
    c.fillText("Turtle", 192, 182);
    c.beginPath();
    c.fillStyle = "#151922";
    c.roundRect(145, 12, 94, 23, 14);
    c.fill();
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i % 2 ? "#bdfaff" : "#ffffff";
      const h = 46 + 116 * Math.sin(i * 1.23) ** 2;
      c.beginPath();
      c.roundRect(64 + i * 21, 361 - h / 2, 12, h, 6);
      c.fill();
    }
    c.fillStyle = "#e6f8ff";
    c.beginPath();
    c.arc(192, 627, 47, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ea662d";
    c.beginPath();
    c.arc(192, 627, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "white";
    c.fillRect(120, 742, 144, 6);
  });
}
