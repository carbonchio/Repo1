/** I luoghi del combattimento, uno per stile. Coordinate del mondo: il suolo è a y 0, verso l'alto è negativo. */
import type { Theme } from "../themes";
import { INK, gearShape, noise, puff, type Ctx } from "./draw";

export const SKIES: Record<Theme, [number, string][]> = {
  steampunk: [
    [0, "#1f1638"],
    [0.45, "#7c2d45"],
    [0.78, "#e36a35"],
    [1, "#ffd27a"],
  ],
  fantasy: [
    [0, "#0d1a45"],
    [0.5, "#3f4a96"],
    [0.82, "#a980bd"],
    [1, "#ffd9c4"],
  ],
  scifi: [
    [0, "#050818"],
    [0.55, "#1b2266"],
    [0.85, "#5a3fb8"],
    [1, "#ff9a6b"],
  ],
  anime: [
    [0, "#3d8ecb"],
    [0.6, "#93cde6"],
    [1, "#f0f3dc"],
  ],
};

/** Città di ciminiere vista da un tetto, con il sole a ingranaggio. Coordinate del mondo, y verso l'alto negativa. */
function city(ctx: Ctx, camX: number, t: number) {
  ctx.save();
  ctx.translate(camX * 0.88 + 160, -300);
  ctx.rotate(t * 0.12);
  ctx.fillStyle = "#ffe6a0";
  ctx.fill(gearShape(210, 22), "evenodd");
  ctx.fillStyle = "#fff4cf";
  ctx.beginPath();
  ctx.arc(0, 0, 135, 0, 7);
  ctx.fill();
  ctx.restore();

  for (const [px, py, s, v] of [
    [-420, -560, 1, 14],
    [520, -470, 0.62, -9],
  ]) {
    ctx.save();
    ctx.translate(camX * 0.8 + px + t * v, py + Math.sin(t + px) * 6);
    ctx.scale(s, s);
    ctx.fillStyle = "#4a1c33";
    ctx.beginPath();
    ctx.ellipse(0, 0, 130, 42, 0, 0, 7);
    ctx.fill();
    ctx.fill(
      new Path2D("M-110 -8L-164 -40L-150 0L-164 40L-110 8ZM-44 52H44L32 76H-32ZM-34 38h4v16h-4ZM30 38h4v16h-4Z"),
    );
    ctx.fillStyle = "#ffc45e";
    ctx.fillRect(-24, 58, 12, 8);
    ctx.fillRect(-4, 58, 12, 8);
    ctx.fillRect(16, 58, 12, 8);
    ctx.restore();
  }

  for (const [depth, color, base, tall, seed] of [
    [0.7, "#a5403c", 60, 190, 3],
    [0.45, "#5b2032", 30, 170, 40],
  ] as [number, string, number, number, number][]) {
    ctx.save();
    ctx.translate(camX * depth, 0);
    for (let i = -13; i <= 13; i++) {
      const [n, m] = [noise(seed + i), noise(seed * 2 + i * 5)];
      const [x, h] = [i * 128 + n * 40, base + n * tall];
      ctx.fillStyle = color;
      ctx.fillRect(x, -h, 104 + m * 40, h + 20);
      if (m > 0.5) {
        ctx.fillRect(x + 20, -h - 90 - n * 60, 26, 170);
        ctx.fillRect(x + 14, -h - 98 - n * 60, 38, 12);
        for (let s = 0; s < 4; s++) {
          const k = (t * 0.22 + s / 4 + n) % 1;
          puff(ctx, x + 33 + k * 90, -h - 105 - n * 60 - k * 130, 12 + k * 36, 0.32 * (1 - k), "#f0b27c");
        }
      } else if (m > 0.25) {
        ctx.beginPath();
        ctx.arc(x + 58, -h, 44, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x + 55, -h - 84, 6, 50);
      }
      if (depth < 0.5) {
        ctx.fillStyle = "#ffb84f";
        for (let w = 0; w < 4; w++)
          if (noise(i * 9 + w) > 0.45) ctx.fillRect(x + 14 + w * 24, -h + 24 + noise(i + w) * 30, 11, 16);
      }
    }
    ctx.restore();
  }
}

function disc(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}

/** Ripete un disegno lungo l'orizzonte, su uno strato che scorre più piano della scena. */
function layer(ctx: Ctx, camX: number, depth: number, step: number, draw: (x: number, i: number) => void) {
  ctx.save();
  ctx.translate(camX * depth, 0);
  const n = Math.ceil(1900 / step);
  for (let i = -n; i <= n; i++) draw(i * step, i);
  ctx.restore();
}

const WING_UP = "M6 0Q-16 -56 -74 -60Q-52 -38 -54 -20Q-36 -24 -28 -6Z";
const DRAGON =
  "M-96 14Q-60 26 -28 4Q6 -16 38 -4Q56 -14 62 -28L70 -18Q88 -16 98 -4Q84 0 74 -2Q64 16 36 18Q0 32 -34 26Q-66 36 -96 14ZM-96 14L-116 4L-110 20L-122 28Z";

/** Notte incantata: luna piena, castello, draghi e abeti. */
function kingdom(ctx: Ctx, camX: number, t: number) {
  ctx.save();
  ctx.translate(camX * 0.9, 0);
  disc(ctx, 190, -330, 250, "rgb(255 246 214 / 0.18)");
  disc(ctx, 190, -330, 190, "#fff3cf");
  for (const [x, y, r] of [
    [130, -390, 34],
    [250, -300, 24],
    [180, -250, 15],
    [270, -400, 13],
  ])
    disc(ctx, x, y, r, "#efdcaa");
  for (let i = 0; i < 40; i++)
    disc(
      ctx,
      noise(i) * 2800 - 1400,
      -300 - noise(i + 60) * 520,
      2 + noise(i * 3) * 3 * Math.abs(Math.sin(t * 2 + i)),
      "#fff6d6",
    );
  ctx.restore();

  layer(ctx, camX, 0.8, 330, (x, i) => {
    const h = 150 + noise(i + 5) * 150;
    ctx.fillStyle = "#5d5aa3";
    ctx.beginPath();
    ctx.moveTo(x - 260, 10);
    ctx.lineTo(x, -h);
    ctx.lineTo(x + 260, 10);
    ctx.fill();
  });

  for (const [px, py, s, v] of [
    [-330, -470, 1.15, 30],
    [560, -380, 0.7, -20],
  ]) {
    ctx.save();
    ctx.translate(camX * 0.75 + px + t * v, py + Math.sin(t * 2 + px) * 12);
    ctx.scale(s * Math.sign(v), s);
    ctx.fillStyle = "#3b1f47";
    ctx.fill(new Path2D(DRAGON));
    ctx.scale(1, Math.sin(t * 7 + px));
    ctx.fill(new Path2D(WING_UP));
    ctx.restore();
  }

  // Castello sul colle
  ctx.save();
  ctx.translate(camX * 0.66 - 150, 0);
  ctx.fillStyle = "#33306e";
  ctx.beginPath();
  ctx.ellipse(0, 20, 520, 130, 0, Math.PI, 0);
  ctx.fill();
  for (const [x, w, h] of [
    [-170, 60, 250],
    [-80, 90, 330],
    [40, 60, 280],
    [130, 74, 220],
  ]) {
    ctx.fillRect(x, -h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 12, -h);
    ctx.lineTo(x + w / 2, -h - 90);
    ctx.lineTo(x + w + 12, -h);
    ctx.fill();
  }
  ctx.fillRect(-170, -190, 370, 190);
  for (let i = 0; i < 9; i++) ctx.fillRect(-170 + i * 42, -206, 22, 20);
  ctx.fillStyle = "#ffcf6b";
  for (const [x, y] of [
    [-148, -220],
    [-44, -290],
    [-44, -220],
    [62, -245],
    [160, -190],
    [-110, -140],
    [10, -140],
    [100, -140],
  ])
    ctx.fillRect(x, y, 15, 24);
  ctx.fillStyle = "#c23a4b";
  for (const x of [-140, -35, 70]) {
    const top = x === -35 ? -420 : x === 70 ? -370 : -340;
    ctx.beginPath();
    ctx.moveTo(x, top - 34);
    ctx.lineTo(x + 46 + Math.sin(t * 6 + x) * 6, top - 22);
    ctx.lineTo(x, top - 8);
    ctx.fill();
  }
  ctx.restore();

  layer(ctx, camX, 0.4, 92, (x, i) => {
    const s = 0.8 + noise(i + 20) * 0.7;
    ctx.fillStyle = "#123a3d";
    ctx.beginPath();
    for (const [w, a, b] of [
      [46, 10, -80],
      [36, -50, -130],
      [24, -100, -180],
    ]) {
      ctx.moveTo(x - w * s, a * s);
      ctx.lineTo(x, b * s);
      ctx.lineTo(x + w * s, a * s);
    }
    ctx.fill();
  });
}

/** Avamposto orbitale: pianeta con anelli, astronavi e moduli con le luci accese. */
function outpost(ctx: Ctx, camX: number, t: number) {
  ctx.save();
  ctx.translate(camX * 0.9, 0);
  for (let i = 0; i < 70; i++)
    disc(ctx, noise(i) * 3000 - 1500, -120 - noise(i + 60) * 760, 1.5 + noise(i * 3) * 3, "#ffffff");
  ctx.translate(230, -370);
  const planet = ctx.createRadialGradient(-80, -80, 20, 0, 0, 220);
  planet.addColorStop(0, "#ffe0bf");
  planet.addColorStop(0.45, "#ff7a3c");
  planet.addColorStop(1, "#7a1a3c");
  ctx.rotate(-0.3);
  ctx.lineWidth = 26;
  ctx.strokeStyle = "#ffe3c8";
  const ring = (from: number, to: number) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, 340, 74, 0, from, to);
    ctx.stroke();
  };
  ring(Math.PI, Math.PI * 2);
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(0, 0, 200, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgb(255 220 180 / 0.35)";
  for (const y of [-120, -50, 70, 130]) ctx.fillRect(-220, y + Math.sin(y) * 10, 440, 20);
  ctx.restore();
  ring(0, Math.PI);
  ctx.restore();

  for (const [px, py, s, v] of [
    [-460, -480, 1, 60],
    [620, -300, 0.6, -46],
  ]) {
    ctx.save();
    ctx.translate(camX * 0.78 + px + t * v, py);
    ctx.scale(s * Math.sign(v), s);
    ctx.fillStyle = "#8fe3ff";
    ctx.fill(new Path2D(`M-96 -10L${-150 - Math.sin(t * 40) * 18} 2L-96 14Z`));
    ctx.fillStyle = "#e8ecf2";
    ctx.fill(new Path2D("M-96 -20H40Q92 -14 116 2Q92 16 40 20H-96Z"));
    ctx.fillStyle = "#ff6a30";
    ctx.fill(new Path2D("M-84 -20L-60 -58H-28L-34 -20ZM-84 20L-60 54H-28L-34 20Z"));
    ctx.fillStyle = "#2746ff";
    ctx.fillRect(44, -11, 36, 9);
    ctx.restore();
  }

  for (const [depth, color, light, tall, seed] of [
    [0.68, "#46408f", "#8f8be0", 210, 3],
    [0.42, "#1b2150", "#8fe3ff", 150, 40],
  ] as [number, string, string, number, number][])
    layer(ctx, camX, depth, 150, (x, i) => {
      const [n, m] = [noise(seed + i), noise(seed * 2 + i * 5)];
      const h = 50 + n * tall;
      ctx.fillStyle = color;
      if (m > 0.6) {
        // Cupola
        ctx.beginPath();
        ctx.arc(x + 70, -h * 0.4, 74, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x - 4, -h * 0.4, 148, h);
      } else {
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, -h + 26);
        ctx.lineTo(x + 26, -h);
        ctx.lineTo(x + 112, -h);
        ctx.lineTo(x + 112, 20);
        ctx.fill();
        if (m < 0.25) {
          ctx.fillRect(x + 54, -h - 90, 6, 92);
          ctx.beginPath();
          ctx.arc(x + 57, -h - 80, 34, 0.3, Math.PI - 0.3);
          ctx.fill();
          if (Math.sin(t * 5 + i) > 0) disc(ctx, x + 57, -h - 94, 7, "#ff6a30");
        }
      }
      ctx.fillStyle = light;
      for (let w = 0; w < 4; w++)
        if (noise(i * 9 + w) > 0.4)
          ctx.fillRect(x + 16 + w * 23, (m > 0.6 ? -h * 0.4 : -h + 22) + 14 + (w % 2) * 18, 15, 7);
    });
}

/** I quadri dello stile anime, dipinti da scripts/paint-anime.mjs. */
const paintings = new Map<string, HTMLImageElement>();
function painting(name: "clouds" | "hills" | "meadow"): HTMLImageElement {
  let image = paintings.get(name);
  if (!image) {
    image = new Image();
    image.src = `/anime/${name}.webp`;
    paintings.set(name, image);
  }
  return image;
}

/** Da aspettare prima del combattimento. Se un quadro non arriva restano cielo e prato a tinta unita. */
export async function preloadPlaces(theme: Theme) {
  if (theme !== "anime") return;
  await Promise.allSettled((["clouds", "hills", "meadow"] as const).map((name) => painting(name).decode()));
}

/** Ripete il quadro in orizzontale, una volta sì e una no allo specchio, così i bordi combaciano. */
function hang(ctx: Ctx, image: HTMLImageElement, x: number, y: number, w: number, h: number, mirror: boolean) {
  if (!image.naturalWidth) return;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x + i * w, y);
    if (mirror && i % 2) ctx.scale(-1, 1);
    ctx.drawImage(image, -w / 2, 0, w + 1, h);
    ctx.restore();
  }
}

/** Collina d'estate: cumuli che passano piano, casette dal tetto rosso, erba al vento. */
function countryside(ctx: Ctx, camX: number, t: number) {
  hang(ctx, painting("clouds"), camX * 0.92 - 500 + t * 9, -960, 2400, 900, true);
  hang(ctx, painting("hills"), camX * 0.62 + 200, -560, 2275, 560, true);
  // Semi di tarassaco nel vento
  for (let i = 0; i < 26; i++) {
    const k = (noise(i) + t * (0.05 + noise(i + 7) * 0.06)) % 1;
    const x = camX + (noise(i * 3) - 0.8) * 1700 + k * 900;
    const y = -60 - noise(i * 5) * 460 + Math.sin(t * 2 + i) * 16;
    ctx.strokeStyle = "rgb(255 253 240 / 0.9)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(s * 1.05 + t) * 7, y + Math.sin(s * 1.05 + t) * 7);
    }
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 14);
    ctx.stroke();
  }
}

export function drawScenery(ctx: Ctx, camX: number, t: number, theme: Theme) {
  ({ steampunk: city, fantasy: kingdom, scifi: outpost, anime: countryside })[theme](ctx, camX, t);
}

const GROUNDS: Record<Theme, { fill: [string, string, string]; edge: string; joints: string }> = {
  steampunk: { fill: ["#8a4b32", "#4d2822", "#1d0f12"], edge: "#d9a849", joints: "rgb(20 8 6 / 0.55)" },
  fantasy: { fill: ["#8b93a3", "#545a72", "#22243c"], edge: "#6fbf73", joints: "rgb(20 20 45 / 0.5)" },
  scifi: { fill: ["#e8ecf2", "#9aa6bf", "#3a4468"], edge: "#ff6a30", joints: "rgb(16 22 43 / 0.45)" },
  anime: { fill: ["#8cc35a", "#5f9d45", "#2f6338"], edge: "#8cc35a", joints: "transparent" },
};

export function drawGround(ctx: Ctx, camX: number, theme: Theme) {
  const { fill, edge, joints } = GROUNDS[theme];
  const g = ctx.createLinearGradient(0, -34, 0, 420);
  g.addColorStop(0, fill[0]);
  g.addColorStop(0.35, fill[1]);
  g.addColorStop(1, fill[2]);
  ctx.fillStyle = g;
  ctx.fillRect(camX - 2600, -34, 5200, 2600);
  if (theme === "anime") {
    hang(ctx, painting("meadow"), 0, -64, 1500, 525, false);
    return;
  }
  ctx.fillStyle = edge;
  ctx.fillRect(camX - 2600, -42, 5200, 9);
  ctx.strokeStyle = joints;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = -16; i <= 16; i++) {
    ctx.moveTo(i * 150, -33);
    ctx.lineTo(i * 150 * 2.6, 460);
  }
  for (const y of [10, 74, 180, 350]) {
    ctx.moveTo(camX - 2600, y);
    ctx.lineTo(camX + 2600, y);
  }
  ctx.stroke();
}
