import type { Theme } from "../themes";
import { Brush, gearShape, lerp, polar, type Ctx, type Point } from "./draw";
import { LOOKS } from "./look";

export type Face = "calm" | "angry" | "shout" | "hurt" | "smile" | "out";
export type FighterId = "chitarrista1" | "bassista" | "chitarrista2" | "misterx" | "cantante";

/** Angoli in gradi, assoluti: 0 in basso, 90 davanti, 180 in alto. */
export type Pose = {
  lean: number;
  head: number;
  armF: [number, number];
  armB: [number, number];
  legF: [number, number];
  legB: [number, number];
  weapon: number;
};

export type Build = {
  skin: [string, string];
  hair: [string, string];
  coat: [string, string];
  sleeve: [string, string];
  legs: [string, string];
  boots: [string, string];
  /** Cassa dello strumento, lame e mantello. */
  guitar: [string, string];
  blade: [string, string];
  cape: [string, string];
  eye: string;
  aura: string;
  torso: number;
  thigh: number;
  shin: number;
  upper: number;
  fore: number;
  arm: number;
  leg: number;
  shoulder: number;
  waist: number;
  headSize: number;
  /** Grandezza dei piedi: 1 è normale. */
  foot: number;
};

export const CAST: Record<FighterId, Build> = {
  chitarrista1: {
    skin: ["#f8d3ad", "#dd9c78"],
    hair: ["#e2512f", "#9c2a1b"],
    coat: ["#8e2433", "#551220"],
    sleeve: ["#8e2433", "#551220"],
    legs: ["#4a3633", "#2c1f1f"],
    boots: ["#8a5429", "#553012"],
    guitar: ["#d63d2b", "#8a1d1a"],
    blade: ["#e9e4da", "#9c9690"],
    cape: ["#6d2f7a", "#421a4c"],
    eye: "#35b27c",
    aura: "#ff7a3c",
    torso: 88,
    thigh: 84,
    shin: 88,
    upper: 54,
    fore: 54,
    arm: 21,
    leg: 31,
    shoulder: 30,
    waist: 21,
    headSize: 1,
    foot: 1,
  },
  bassista: {
    skin: ["#dca273", "#a56b45"],
    hair: ["#5a2f1c", "#33180e"],
    coat: ["#74532b", "#483017"],
    sleeve: ["#d3a04a", "#86571d"],
    legs: ["#3c4a52", "#242e34"],
    boots: ["#4b3a30", "#2b1f19"],
    guitar: ["#3f6f63", "#1f4038"],
    blade: ["#e9e4da", "#9c9690"],
    cape: ["#6d2f7a", "#421a4c"],
    eye: "#e39a22",
    aura: "#ffc93c",
    torso: 112,
    thigh: 80,
    shin: 84,
    upper: 64,
    fore: 66,
    arm: 40,
    leg: 44,
    shoulder: 56,
    waist: 40,
    headSize: 0.98,
    foot: 1,
  },
  chitarrista2: {
    skin: ["#f6dccb", "#d4a393"],
    hair: ["#23707a", "#114048"],
    coat: ["#2c3a63", "#18213d"],
    sleeve: ["#2c3a63", "#18213d"],
    legs: ["#d9cdb6", "#a5957a"],
    boots: ["#241c22", "#120d11"],
    guitar: ["#3f63b8", "#1f3270"],
    blade: ["#f0ece2", "#a29ca0"],
    cape: ["#6d2f7a", "#421a4c"],
    eye: "#8f5fe0",
    aura: "#57d6d0",
    torso: 90,
    thigh: 90,
    shin: 94,
    upper: 56,
    fore: 56,
    arm: 18,
    leg: 27,
    shoulder: 27,
    waist: 18,
    headSize: 0.96,
    foot: 1,
  },
  // Il batterista: cappuccio e mantello scuri, il volto non si vede mai.
  misterx: {
    skin: ["#17121c", "#0b080e"],
    hair: ["#17121c", "#0b080e"],
    coat: ["#3b3340", "#211b26"],
    sleeve: ["#4a4150", "#2a232f"],
    legs: ["#302a36", "#1a161f"],
    boots: ["#28222c", "#141017"],
    guitar: ["#5b2530", "#32121a"],
    blade: ["#d9a849", "#8f5f20"],
    cape: ["#352d3d", "#1b1621"],
    eye: "#000000",
    aura: "#a45ce0",
    torso: 98,
    thigh: 88,
    shin: 90,
    upper: 58,
    fore: 58,
    arm: 24,
    leg: 32,
    shoulder: 36,
    waist: 25,
    headSize: 1.04,
    foot: 1,
  },
  // Il cantante: un adolescente scalzo, con piedi enormi e pelosi.
  cantante: {
    skin: ["#f7cfa6", "#d9986f"],
    hair: ["#8a5228", "#552e14"],
    coat: ["#3f7f78", "#235049"],
    sleeve: ["#efe0c0", "#bda67c"],
    legs: ["#7a5a3a", "#4d3621"],
    boots: ["#f7cfa6", "#d9986f"],
    guitar: ["#8b7f74", "#554b43"],
    blade: ["#e9e4da", "#9c9690"],
    cape: ["#6d2f7a", "#421a4c"],
    eye: "#4a8fd0",
    aura: "#8fdc5a",
    torso: 74,
    thigh: 62,
    shin: 64,
    upper: 46,
    fore: 46,
    arm: 16,
    leg: 24,
    shoulder: 23,
    waist: 16,
    headSize: 1,
    foot: 2.5,
  },
};
export const FIGHTERS = Object.keys(CAST) as FighterId[];

/** Il personaggio vestito secondo lo stile del sito. Corporatura, volto e strumento non cambiano. */
export const dressed = (id: FighterId, theme: Theme): Build => ({ ...CAST[id], ...LOOKS[theme].builds[id] });

/* ---------- Volti ---------- */

function eye(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  face: Face,
  far: boolean,
  soft: boolean,
) {
  const { ctx } = b;
  if (face === "smile" || face === "out") {
    const up = face === "smile" ? -h * 0.5 : h * 0.35;
    b.stroke(`M${x - w / 2} ${y + 2}Q${x} ${y + up} ${x + w / 2} ${y + 2}`, b.ink, 3);
    return;
  }
  if (face === "hurt") {
    b.stroke(`M${x - w / 2} ${y - 5}L${x + w * 0.35} ${y + 1}L${x - w / 2} ${y + 7}`, b.ink, 3);
    return;
  }
  if (soft) {
    // Occhio semplice e tondo, da film dipinto a mano
    const oval = (dx: number, dy: number, rx: number, ry: number, fill: string) => {
      const p = new Path2D();
      p.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7);
      b.fill(p, fill);
    };
    oval(0, 1, w * 0.46, h * 0.42, "#fffaf0");
    oval(w * 0.05, 1, w * 0.3, h * 0.38, color);
    oval(w * 0.05, 0, w * 0.2, h * 0.28, "#2c1d18");
    oval(-w * 0.07, -h * 0.13, w * 0.09, h * 0.1, "#ffffff");
    b.stroke(`M${x - w * 0.5} ${y - h * 0.18}Q${x} ${y - h * 0.62} ${x + w * 0.5} ${y - h * 0.18}`, b.ink, 2.8);
    return;
  }
  const cut = face === "calm" ? 0.32 : 0.5; // quanto la palpebra taglia l'occhio
  const inner = far ? -1 : 1;
  const shape = new Path2D();
  shape.moveTo(x - w / 2, y - h * (0.5 - (inner < 0 ? cut : 0.12)));
  shape.quadraticCurveTo(x, y - h * 0.62, x + w / 2, y - h * (0.5 - (inner > 0 ? cut : 0.12)));
  shape.quadraticCurveTo(x + w * 0.46, y + h * 0.5, x + w * 0.05, y + h * 0.5);
  shape.quadraticCurveTo(x - w * 0.42, y + h * 0.48, x - w / 2, y - h * (0.5 - (inner < 0 ? cut : 0.12)));
  b.fill(shape, "#fffaf0");
  ctx.save();
  ctx.clip(shape);
  const ix = x + w * 0.08;
  const iris = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  iris.addColorStop(0.1, "#1b1420");
  iris.addColorStop(0.55, color);
  iris.addColorStop(1, "#f7ffe8");
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.ellipse(ix, y, w * 0.33, h * 0.5, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#120b14";
  ctx.beginPath();
  ctx.ellipse(ix, y - h * 0.03, w * 0.14, h * 0.24, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(ix - w * 0.13, y - h * 0.17, w * 0.12, h * 0.13, 0, 0, 7);
  ctx.ellipse(ix + w * 0.14, y + h * 0.24, w * 0.06, h * 0.07, 0, 0, 7);
  ctx.fill();
  ctx.restore();
  // Ciglia superiori, spesse e a punta verso l'esterno
  const lash = new Path2D();
  const [l, r] = [y - h * (0.5 - (inner < 0 ? cut : 0.12)), y - h * (0.5 - (inner > 0 ? cut : 0.12))];
  lash.moveTo(x - w * (inner > 0 ? 0.72 : 0.5), l + (inner > 0 ? 3 : 0));
  lash.quadraticCurveTo(x, y - h * 0.86, x + w * (inner < 0 ? 0.7 : 0.52), r + (inner < 0 ? 3 : 0));
  lash.quadraticCurveTo(x, y - h * 0.58, x - w * (inner > 0 ? 0.72 : 0.5), l + (inner > 0 ? 3 : 0));
  b.fill(lash, b.ink);
}

function mouth(b: Brush, face: Face) {
  if (face === "shout") {
    b.cel(new Path2D("M5 25Q15 21 25 25Q25 38 15 38Q6 37 5 25Z"), "#7d1f1d", undefined, 0, 0, 2.5);
    b.fill("M7 25.5Q15 22.5 23 25.5L22 28.5Q15 26.5 8 28.5Z", "#fff");
  } else if (face === "hurt") b.stroke("M7 31L12 27L17 31L22 27", b.ink, 2.6);
  else if (face === "angry") b.cel(new Path2D("M7 27L23 26L22 32L9 32Z"), "#fff", undefined, 0, 0, 2.2);
  else if (face === "smile")
    b.cel(new Path2D("M5 25Q16 29 25 23Q23 35 15 35Q8 34 5 25Z"), "#8d2a26", undefined, 0, 0, 2.4);
  else b.stroke("M9 29Q15 30 21 28", b.ink, 2.6);
}

/** Testa girata di tre quarti verso destra, centrata sull'origine, alta circa 85 unità. */
export function drawHead(
  ctx: Ctx,
  id: FighterId,
  face: Face,
  wind: number,
  flat: string | null = null,
  line = 4,
  theme: Theme = "steampunk",
) {
  const b = new Brush(ctx, flat, line, LOOKS[theme].ink);
  const c = dressed(id, theme);
  const { metal, accent } = LOOKS[theme];
  const man = id === "bassista";
  if (id === "misterx") return hood(b, c, metal, accent, wind);

  if (id === "cantante") {
    b.locks(
      [
        [-14, -34, -58, -40, -30, -12],
        [-26, -20, -62, -4, -30, 6],
        [-28, -4, -54, 30, -20, 20],
      ],
      ...c.hair,
      wind,
    );
  } else if (id === "chitarrista1") {
    b.locks(
      [
        [-10, -34, -74, -58, -30, -14],
        [-24, -22, -92, -22, -32, 4],
        [-28, -8, -88, 18, -28, 18],
        [-26, 6, -72, 50, -16, 26],
        [-20, 14, -46, 66, -4, 26],
        [6, -38, -42, -84, -20, -28],
      ],
      ...c.hair,
      wind,
    );
  } else if (id === "chitarrista2") {
    b.locks(
      [
        [-14, -30, -92, 34, -26, 2],
        [-26, -10, -104, 76, -26, 14],
        [-28, 4, -88, 116, -20, 22],
        [-26, 10, -56, 128, -4, 26],
        [-20, 12, -26, 96, 6, 22],
      ],
      ...c.hair,
      wind,
    );
  }

  b.cel(new Path2D("M-34 2Q-42 -2 -38 10Q-35 18 -27 16Z"), ...c.skin, 3, -2);
  const jaw = man
    ? "M-34 -6C-40 -54 36 -56 36 -10L36 8C36 24 31 34 24 40L6 44C-6 42 -22 34 -29 18Z"
    : "M-32 -12C-34 -46 32 -46 35 -10L35 4C35 16 31 23 25 30Q16 41 9 41C-2 40 -20 30 -28 15Z";
  b.cel(new Path2D(jaw), ...c.skin, 9, -5);
  if (!flat) {
    // Ombra dei capelli sulla fronte
    ctx.save();
    ctx.clip(new Path2D(jaw));
    if (man) {
      b.fill("M-22 -34Q-8 -45 10 -42Q-6 -36 -16 -25Z", "#fff3dc"); // riflesso sulla testa pelata
      b.fill("M16 -40Q21 -38 23 -34Q18 -36 14 -38Z", "#fff3dc");
    } else b.fill("M-40 -50H40V-8L28 -14L18 -4L6 -14L-6 -3L-16 -12L-26 8L-40 10Z", c.skin[1]);
    ctx.restore();

    const [w, h] = man ? [13, 11] : [17, 20];
    eye(b, 1, 6, w, h, c.eye, face, false, theme === "anime");
    eye(b, 25, 6, w * 0.68, h * 0.95, c.eye, face, true, theme === "anime");
    const tense = face === "calm" || face === "smile" ? 0 : face === "hurt" ? -4 : 5;
    const thick = man ? 5.5 : 3;
    const brow = man ? -5 : -9;
    b.stroke(`M-9 ${brow - tense * 0.5}Q0 ${brow - 4} 9 ${brow + tense}`, man ? c.hair[1] : c.hair[1], thick);
    b.stroke(`M19 ${brow + tense}Q26 ${brow - 3} 32 ${brow - tense * 0.5}`, c.hair[1], thick);
    b.stroke("M16 14L19 19L15 20", c.skin[1], 2.4);
    if (!man) b.fill("M-9 18h9v3h-9ZM24 18h7v3h-7Z", "rgb(230 110 90 / 0.45)");
    if (!man) mouth(b, face);
  }

  if (id === "chitarrista1") {
    b.locks(
      [
        [-34, -18, -40, 26, -20, -28],
        [-26, -30, -20, 8, -4, -36],
        [-10, -38, 6, 2, 10, -40],
        [4, -40, 24, -2, 24, -36],
        [18, -38, 44, 4, 36, -20],
        [-30, -20, -58, -62, 0, -40],
        [-16, -36, -14, -82, 16, -40],
        [4, -40, 38, -72, 32, -28],
      ],
      ...c.hair,
      wind,
    );
    if (theme === "steampunk") goggles(b, -30, metal);
    else if (theme === "fantasy") crown(b, metal, accent);
    else if (theme === "scifi") visor(b, metal, accent);
    else strawHat(b);
  } else if (id === "chitarrista2") {
    if (theme === "anime") b.cel(new Path2D("M-36 -6Q-40 -54 2 -53Q42 -52 37 -14L22 -30L-18 -30Z"), ...c.hair, 8, -5);
    b.locks(
      [
        [-34, -18, -34, 34, -20, -26],
        [-26, -28, -8, 6, 0, -34],
        [-6, -36, 30, 0, 22, -36],
        [16, -36, 43, 14, 36, -16],
      ],
      ...c.hair,
      wind,
    );
    if (theme === "steampunk") topHat(b, metal, accent);
    else if (theme === "fantasy") wizardHat(b, c.cape, metal, accent);
    else if (theme === "scifi") helmet(b, metal, accent);
    else beret(b);
  } else if (id === "cantante") {
    if (!flat)
      for (const [x, y] of [
        [-7, 17],
        [-2, 21],
        [4, 17],
        [25, 19],
        [30, 16],
      ])
        b.circle(x, y, 1.5, "#c07a4c", undefined, 0);
    b.locks(
      [
        [-34, -16, -42, 14, -22, -26],
        [-28, -28, -20, 2, -6, -36],
        [-10, -36, 14, -2, 12, -38],
        [6, -38, 36, -4, 30, -30],
        [20, -36, 48, -8, 36, -18],
        [-32, -18, -54, -46, -8, -38],
        [-22, -32, -22, -70, 10, -40],
        [0, -40, 22, -72, 32, -30],
      ],
      ...c.hair,
      wind,
    );
    if (theme === "steampunk") newsCap(b, metal);
    else if (theme === "fantasy") leaves(b, c, accent);
    else if (theme === "scifi") antennas(b, metal, accent);
    else sprout(b);
  } else {
    // Barba piena, a punte, con i baffi sopra
    b.locks(
      [
        [-31, 4, -40, 44, -20, 24],
        [-28, 14, -30, 66, -10, 34],
        [-18, 24, -10, 84, 8, 38],
        [-4, 32, 14, 86, 22, 36],
        [12, 34, 34, 66, 33, 22],
        [26, 26, 44, 40, 36, 8],
      ],
      ...c.hair,
      wind,
    );
    b.fill("M-31 2Q-24 20 -10 24Q14 14 30 24L37 6L36 28Q24 46 6 48Q-18 44 -30 22Z", c.hair[0]);
    if (!flat) {
      mouth(b, face);
      b.stroke("M-22 26Q-14 40 -8 58M0 44Q4 56 8 68M22 40Q26 48 28 56", c.hair[1], 2.6);
    }
    b.locks(
      [
        [16, 17, -14, 32, 15, 27],
        [16, 17, 42, 31, 17, 27],
      ],
      ...c.hair,
      wind,
      line * 0.7,
    );
    if (theme === "steampunk") monocle(b, metal, accent);
    else if (theme === "fantasy") earring(b, metal, accent);
    else if (theme === "scifi") scouter(b, metal, accent);
    else glasses(b);
  }
}

type Pair = [string, string];

/** Cappuccio a punta con dentro soltanto il buio. */
function hood(b: Brush, c: Build, metal: Pair, accent: Pair, wind: number) {
  const tip = Math.sin(wind * 0.8) * 5;
  b.cel(
    new Path2D(
      `M-36 46Q-58 4 -46 -36Q-50 -62 ${-84 + tip} ${-74 + tip}Q-36 -92 6 -66Q42 -46 45 -4Q46 28 34 46Q0 58 -36 46Z`,
    ),
    ...c.cape,
    12,
    -7,
  );
  const opening = "M-8 40Q-24 2 -4 -32Q14 -50 32 -28Q46 6 32 40Q12 50 -8 40Z";
  b.stroke(opening, b.ink, 11);
  b.stroke(opening, metal[1], 5.5);
  b.fill(opening, "#050308");
  if (!b.flat) b.stroke("M-26 -34Q-34 -4 -24 34M-44 -44Q-20 -66 6 -56", c.cape[1], 3.5);
  // Fermaglio del mantello
  b.circle(12, 50, 10, ...metal, b.line * 0.8);
  b.circle(12, 50, 4.5, ...accent, b.line * 0.5);
}

function newsCap(b: Brush, metal: Pair) {
  // Berretto da strillone, portato all'indietro
  b.cel(new Path2D("M-40 -20Q-62 -52 -22 -66Q22 -78 34 -40Q0 -46 -40 -20Z"), "#7c5a3c", "#4b331f", 9, -5);
  b.stroke("M-38 -21Q-4 -46 33 -40", b.ink, 11);
  b.stroke("M-38 -21Q-4 -46 33 -40", "#4b331f", 6);
  b.circle(-8, -68, 4.5, ...metal, b.line * 0.6);
}

function leaves(b: Brush, c: Build, accent: Pair) {
  // Orecchio a punta e coroncina di foglie
  b.cel(new Path2D("M-30 8Q-46 -2 -56 -18Q-50 8 -34 17Z"), ...c.skin, 4, -3);
  b.stroke("M-37 -22Q0 -42 37 -24", "#4a7a35", 5);
  for (const [x, y, a] of [
    [-30, -27, -0.9],
    [-12, -33, -0.3],
    [8, -34, 0.2],
    [26, -30, 0.8],
  ]) {
    b.ctx.save();
    b.ctx.translate(x, y);
    b.ctx.rotate(a);
    b.cel(new Path2D("M0 4Q-9 -7 0 -19Q9 -7 0 4Z"), ...accent, 3, -2, b.line * 0.6);
    b.ctx.restore();
  }
}

function antennas(b: Brush, metal: Pair, accent: Pair) {
  // Cerchietto con due antenne
  b.stroke("M-18 -46L-30 -84M14 -48L24 -86", b.ink, 7);
  b.stroke("M-18 -46L-30 -84M14 -48L24 -86", metal[1], 3);
  b.circle(-30, -86, 7, ...accent, b.line * 0.7);
  b.circle(24, -88, 7, ...accent, b.line * 0.7);
  b.stroke("M-37 -14Q-30 -46 0 -47Q30 -46 38 -18", b.ink, 11);
  b.stroke("M-37 -14Q-30 -46 0 -47Q30 -46 38 -18", metal[0], 6);
}

function sprout(b: Brush) {
  // Un germoglio fra i capelli
  b.stroke("M0 -52Q-1 -66 3 -74", b.ink, 6);
  b.stroke("M0 -52Q-1 -66 3 -74", "#5b8f3a", 3);
  b.cel(new Path2D("M3 -72Q-24 -70 -28 -92Q-2 -96 3 -72Z"), "#8dbb56", "#5b8f3a", 4, -3, b.line * 0.8);
  b.cel(new Path2D("M3 -72Q6 -96 30 -92Q28 -70 3 -72Z"), "#a9d06a", "#6fa548", 4, -3, b.line * 0.8);
}

function topHat(b: Brush, metal: Pair, accent: Pair) {
  const { ctx, line } = b;
  // Cilindro con fascia di ottone
  b.cel(new Path2D("M-25 -34L-32 -92Q2 -102 34 -90L30 -33Z"), "#2a2430", "#15111a", 12, -4);
  b.cel(new Path2D("M-27 -47Q4 -39 31 -46L30 -32Q2 -26 -26 -34Z"), "#d9a849", "#8f5f20", 10, -3, line * 0.7);
  b.cel(new Path2D("M-50 -30Q0 -18 52 -31Q48 -22 30 -20Q0 -14 -34 -20Q-48 -23 -50 -30Z"), "#2a2430", "#15111a", 8, -4);
  ctx.save();
  ctx.translate(18, -50);
  b.cel(gearShape(13, 9), ...accent, 4, -3, line * 0.6);
  ctx.restore();
}

function monocle(b: Brush, metal: Pair, accent: Pair) {
  const { line } = b;
  // Monocolo e placca di ottone
  b.stroke("M-9 14Q-24 26 -32 12", metal[0], 2.4);
  const lens = new Path2D();
  lens.arc(1, 6, 12.5, 0, 7);
  b.stroke(lens, b.ink, 6.5);
  b.stroke(lens, accent[0], 3.4);
  b.circle(-35, 8, 7, ...metal, line * 0.8);
}

function crown(b: Brush, metal: Pair, accent: Pair) {
  // Corona a punte e orecchio da elfo
  b.cel(new Path2D("M-30 8Q-52 -4 -70 -24Q-58 8 -36 18Z"), "#f8d3ad", "#dd9c78", 4, -3);
  b.cel(
    new Path2D("M-37 -22L-42 -52L-24 -38L-12 -62L2 -42L18 -64L24 -40L42 -52L38 -22Q2 -32 -37 -22Z"),
    ...metal,
    6,
    -4,
  );
  for (const [x, y] of [
    [-20, -32],
    [22, -33],
  ])
    b.circle(x, y, 4, "#c23a4b", undefined, b.line * 0.5);
  b.cel(new Path2D("M1 -48L8 -37L1 -27L-6 -37Z"), ...accent, 3, -2, b.line * 0.6);
}

function visor(b: Brush, metal: Pair, accent: Pair) {
  // Visore alzato sulla fronte e microfono
  b.stroke("M-36 -20Q0 -36 38 -22", b.ink, 13);
  b.stroke("M-36 -20Q0 -36 38 -22", metal[1], 8);
  b.cel(new Path2D("M-18 -46L38 -44L42 -22Q12 -30 -16 -20Z"), "#3f8dff", "#2746ff", 6, -4);
  b.fill("M-8 -41L12 -41L2 -28L-9 -26Z", "#c9f3ff");
  b.circle(-34, 4, 12, ...accent);
  b.circle(-34, 4, 5, ...metal, b.line * 0.5);
  b.stroke("M-32 14Q-22 34 0 34", b.ink, 6);
  b.stroke("M-32 14Q-22 34 0 34", metal[0], 2.6);
}

function strawHat(b: Brush) {
  // Cappello di paglia con il nastro rosso
  b.cel(new Path2D("M-34 -26Q-38 -72 2 -74Q42 -72 38 -28Z"), "#ecd08a", "#c79f52", 10, -5);
  b.cel(new Path2D("M-37 -38Q2 -28 40 -40L39 -25Q2 -14 -36 -23Z"), "#c8452f", "#8f2c1e", 8, -3, b.line * 0.7);
  b.cel(
    new Path2D("M-68 -18Q-40 -36 0 -32Q44 -38 70 -24Q50 -10 28 -15Q0 -20 -30 -11Q-54 -6 -68 -18Z"),
    "#f2dc9e",
    "#cfa95c",
    8,
    -4,
  );
  if (!b.flat) b.stroke("M-22 -60Q0 -66 24 -60M-28 -48Q2 -54 32 -49", "#c79f52", 2);
}

function wizardHat(b: Brush, cloth: Pair, metal: Pair, accent: Pair) {
  const { line } = b;
  b.cel(new Path2D("M-30 -30Q-26 -84 -44 -122Q-70 -128 -84 -108Q-66 -146 -28 -136Q14 -108 32 -30Z"), ...cloth, 14, -5);
  b.cel(new Path2D("M-31 -46Q2 -36 27 -46L32 -31Q2 -22 -31 -32Z"), ...metal, 8, -3, line * 0.7);
  b.cel(new Path2D("M-62 -24Q0 -52 62 -28Q50 -14 26 -18Q0 -22 -32 -14Q-54 -12 -62 -24Z"), ...cloth, 8, -4);
  b.fill("M-14 -88L-10 -78L0 -76L-9 -71L-8 -61L-15 -68L-25 -65L-20 -74L-26 -82L-16 -80Z", metal[0]);
  b.circle(6, -40, 6, ...accent, line * 0.6);
}

function helmet(b: Brush, metal: Pair, accent: Pair) {
  // Casco da astronauta aperto davanti
  b.cel(new Path2D("M-40 22Q-60 -78 4 -80Q50 -78 48 -30Q18 -52 -14 -38Q-24 -8 -26 22Z"), ...metal, 12, -5);
  b.fill("M-34 -44Q-22 -72 8 -72Q-14 -62 -24 -40Z", "#ffffff");
  b.stroke("M-14 -38Q18 -52 48 -30", accent[0], 5);
  b.circle(-38, 4, 13, ...accent);
  b.circle(-38, 4, 5.5, "#2746ff", undefined, b.line * 0.5);
  b.stroke("M-46 -10V-52", b.ink, 6);
  b.stroke("M-46 -10V-52", metal[0], 2.4);
  b.circle(-46, -56, 5, ...accent, b.line * 0.6);
}

function beret(b: Brush) {
  // Basco di lana, un po' storto
  b.cel(
    new Path2D("M-42 -26Q-62 -62 -10 -70Q46 -72 44 -40Q42 -30 32 -31Q0 -40 -42 -26Z"),
    "#c8553d",
    "#8d3325",
    10,
    -5,
  );
  b.stroke("M-6 -69Q-6 -78 -1 -81", b.ink, 6);
  b.stroke("M-6 -69Q-6 -78 -1 -81", "#8d3325", 3);
}

function earring(b: Brush, metal: Pair, accent: Pair) {
  // Orecchini d'oro e segno runico sulla fronte
  for (const y of [18, 27]) b.circle(-34, y, 4.5, ...metal, b.line * 0.6);
  b.stroke("M14 -38V-20M14 -36L22 -31L14 -26", accent[1], 5);
  b.stroke("M14 -38V-20M14 -36L22 -31L14 -26", accent[0], 2.6);
}

function scouter(b: Brush, metal: Pair, accent: Pair) {
  // Lente elettronica davanti a un occhio
  b.stroke("M-34 2L-10 -6", b.ink, 9);
  b.stroke("M-34 2L-10 -6", metal[0], 4.5);
  b.ctx.save();
  b.ctx.globalAlpha *= b.flat ? 1 : 0.72;
  b.cel(new Path2D("M-13 -10H15L12 18H-8Z"), "#6fe3ff", "#2f9bf5", 4, -4, b.line * 0.8);
  b.ctx.restore();
  b.circle(-35, 6, 11, ...accent);
  b.circle(-35, 6, 4.5, ...metal, b.line * 0.5);
}

function glasses(b: Brush) {
  // Occhialini tondi di metallo
  b.stroke("M-34 2L-10 5M12 5L16 5", b.ink, 2.6);
  for (const [x, r] of [
    [1, 11.5],
    [25, 9],
  ]) {
    const p = new Path2D();
    p.arc(x, 6, r, 0, 7);
    b.stroke(p, b.ink, 2.6);
  }
}

function goggles(b: Brush, y: number, metal: Pair) {
  const { ctx } = b;
  b.stroke(`M-36 ${y + 6}Q0 ${y - 8} 38 ${y + 4}`, b.ink, 13);
  b.stroke(`M-36 ${y + 6}Q0 ${y - 8} 38 ${y + 4}`, "#6b3f20", 8);
  for (const [x, r] of [
    [2, 13],
    [26, 10],
  ]) {
    b.circle(x, y, r, ...metal);
    b.circle(x, y, r * 0.66, "#5fc7c0", "#2b7f86", b.line * 0.5);
    if (!b.flat) {
      ctx.strokeStyle = "#e9fffb";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 3.4, 4.8);
      ctx.stroke();
    }
  }
}

/* ---------- Armi: strumenti musicali a vapore ---------- */

function drawWeapon(b: Brush, id: FighterId, glow: number, theme: Theme) {
  const { ctx } = b;
  const c = dressed(id, theme);
  const { metal, accent, steel } = LOOKS[theme];
  // L'arma punta verso il basso (direzione 0) e la mano è nell'origine.
  const strings = (n: number, gap: number, to: number) => {
    for (let i = 0; i < n; i++) b.stroke(`M${(i - (n - 1) / 2) * gap} -40V${to}`, "#ffe9ad", 1.3);
  };
  if (id === "chitarrista1") {
    // Chitarra-ascia: cassa a due spalle con lame ai lati e scarichi a vapore
    b.limb([-22, 172], [-30, 206], 11, 14, ...metal);
    b.limb([22, 172], [30, 206], 11, 14, ...metal);
    b.cel(
      new Path2D(
        "M-30 92Q-74 96 -72 142Q-70 178 -46 190Q-54 150 -30 118ZM30 92Q74 96 72 142Q70 178 46 190Q54 150 30 118Z",
      ),
      ...c.blade,
      8,
      -4,
    );
    b.cel(
      new Path2D(
        "M-8 92Q-16 70 -36 62Q-48 92 -36 118Q-58 138 -52 166Q-44 190 0 188Q44 190 52 166Q58 138 36 118Q48 92 36 62Q16 70 8 92Z",
      ),
      ...c.guitar,
      14,
      -10,
    );
    b.fill("M8 100Q30 104 26 124Q44 146 30 170Q16 176 8 160Z", "#f8e6bd");
    b.limb([0, -40], [0, 100], 13, 14, "#7a4726", "#48260f");
    for (let i = 0; i < 8; i++) b.stroke(`M-6 ${-28 + i * 15}H6`, "#e7bf68", 1.8);
    b.cel(new Path2D("M-8 -38L-17 -74L6 -80L14 -62L9 -38Z"), "#3a2014", "#22110a", 5, -3);
    b.stroke("M-18 -50H-24M-20 -60H-26M-22 -70H-28", metal[0], 5);
    b.stroke("M-13 122H13M-13 140H13", "#1c0e06", 9);
    b.stroke("M-14 162H14", metal[0], 7);
    strings(3, 4, 162);
  } else if (id === "bassista") {
    // Basso-martello: manico lungo, quattro corde, cassa pesante
    b.limb([-44, 176], [-64, 176], 26, 20, ...steel);
    b.limb([44, 176], [64, 176], 26, 20, ...steel);
    b.cel(
      new Path2D(
        "M-10 120Q-20 84 -46 76Q-58 100 -44 134Q-66 160 -58 196Q-44 224 0 222Q46 224 60 194Q66 160 44 138Q54 118 40 100Q22 100 10 124Z",
      ),
      ...c.guitar,
      16,
      -10,
    );
    b.fill("M10 134Q34 128 34 146Q48 170 36 200Q18 208 10 190Z", metal[0]);
    b.limb([0, -66], [0, 134], 17, 19, "#6b3a20", "#3d1e0d");
    for (let i = 0; i < 10; i++) b.stroke(`M-7 ${-50 + i * 17}H7`, "#e7bf68", 2);
    b.cel(new Path2D("M-10 -64L-16 -112Q0 -122 15 -108L11 -64Z"), "#2a1710", "#170b06", 6, -3);
    b.stroke("M-16 -78H-25M-18 -98H-27M14 -78H23M16 -98H25", metal[0], 7);
    b.stroke("M-16 156H16", "#1c0e06", 13);
    b.stroke("M-19 194H19", "#fff0bd", 8);
    strings(4, 4.4, 194);
  } else if (id === "misterx") {
    // Rullante-martello: una bacchetta gigante infilata in un tamburo
    b.limb([0, -58], [0, 206], 11, 15, "#c99a5c", "#85592a");
    b.cel(new Path2D("M-10 204Q-13 226 0 234Q13 226 10 204Z"), "#e3bd84", "#9a6c38", 4, -3);
    b.cel(new Path2D("M-54 108H54V182H-54Z"), ...c.guitar, 14, -10);
    for (const x of [-34, 0, 34]) {
      b.stroke(`M${x} 116V174`, b.ink, 7);
      b.stroke(`M${x} 116V174`, metal[0], 3.4);
    }
    // Le due pelli, strette dai cerchi
    b.cel(new Path2D("M-54 104Q-68 145 -54 186Q-44 145 -54 104Z"), "#f3ead8", "#bdb09a", 4, -3);
    b.cel(new Path2D("M54 104Q68 145 54 186Q44 145 54 104Z"), "#f3ead8", "#bdb09a", 4, -3);
    b.stroke("M-52 108H52M-52 182H52", b.ink, 10);
    b.stroke("M-52 108H52M-52 182H52", metal[0], 5.5);
  } else if (id === "cantante") {
    // Asta del microfono, usata come una lancia
    b.stroke("M0 -70L-26 -92M0 -70L26 -92M0 -70V-98", b.ink, 11);
    b.stroke("M0 -70L-26 -92M0 -70L26 -92M0 -70V-98", metal[1], 6);
    b.limb([0, -72], [0, 160], 9, 9, ...c.guitar);
    b.limb([0, 40], [0, 62], 15, 15, ...metal, b.line * 0.8);
    b.limb([0, 146], [0, 182], 17, 25, "#2c2630", "#17131a");
    b.circle(0, 204, 25, ...c.blade);
    b.stroke("M-23 196H23M-23 212H23M-9 182V226M9 182V226", c.blade[1], 2.4);
    b.stroke("M-24 190Q0 182 24 190", b.ink, 9);
    b.stroke("M-24 190Q0 182 24 190", accent[0], 5);
  } else {
    // Chitarra a freccia con le punte affilate
    b.cel(new Path2D("M-34 160L-74 226L-24 178ZM34 160L74 226L24 178Z"), ...c.blade, 7, -3);
    b.cel(
      new Path2D("M-9 84Q-18 92 -24 108L-62 200Q-58 212 -46 206L0 150L46 206Q58 212 62 200L24 108Q18 92 9 84Z"),
      ...c.guitar,
      12,
      -8,
    );
    b.stroke("M-18 112L-50 194M18 112L50 194", accent[0], 3);
    b.limb([0, -40], [0, 100], 12, 13, "#40261a", "#23120b");
    for (let i = 0; i < 8; i++) b.stroke(`M-5 ${-28 + i * 15}H5`, "#d7dbe6", 1.8);
    b.cel(new Path2D("M-7 -38L-13 -58L0 -92L13 -58L7 -38Z"), ...c.guitar, 5, -3);
    b.stroke("M-13 -52H-19M13 -52H19M-10 -66H-16M10 -66H16", metal[0], 4.5);
    b.stroke("M-11 112H11M-11 126H11", "#1c0e06", 8);
    b.stroke("M-9 140H9", accent[0], 6);
    strings(3, 3.8, 140);
  }
  if (glow > 0 && !b.flat) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const y = 135;
    const g = ctx.createRadialGradient(0, y, 4, 0, y, 150);
    g.addColorStop(0, c.aura);
    g.addColorStop(1, "transparent");
    ctx.globalAlpha = glow * 0.85;
    ctx.fillStyle = g;
    ctx.fillRect(-160, y - 160, 320, 320);
    ctx.restore();
  }
}

/* ---------- Corpo ---------- */

/** Piede scalzo, enorme e peloso: la caviglia è nell'origine e la pianta 30 unità più in basso. */
function hairyFoot(b: Brush, c: Build, wind: number) {
  b.cel(new Path2D("M-13 -12Q-34 6 -30 24Q-28 31 -14 30H72Q94 30 92 16Q88 4 64 0Q32 -4 13 -14Z"), ...c.skin, 7, -7);
  // Dita, dall'alluce al mignolo
  for (const [x, y, r] of [
    [48, 22, 7],
    [59, 21, 8],
    [70, 20, 9],
    [84, 17, 13],
  ]) {
    b.circle(x, y, r, ...c.skin, b.line * 0.7);
    if (!b.flat) b.fill(`M${x} ${y - r * 0.6}Q${x + r * 0.9} ${y - r * 0.6} ${x + r * 0.7} ${y + r * 0.2}Z`, "#fff1df");
  }
  b.locks(
    [
      [-16, -10, -34, 10, -14, 4],
      [-14, -14, -18, 20, 0, 0],
      [-6, -14, 8, 22, 14, -6],
      [4, -14, 32, 18, 28, -5],
      [16, -10, 50, 14, 42, -3],
      [32, -7, 66, 10, 56, -1],
      [50, -4, 82, -4, 66, 3],
    ],
    ...c.hair,
    wind,
    b.line * 0.7,
  );
}

export type Draw = {
  face: Face;
  wind: number;
  drag: number;
  flat?: string | null;
  glow?: number;
  line?: number;
  theme?: Theme;
};

/** Disegna il personaggio con i piedi sull'origine, rivolto a destra. */
export function drawFighter(ctx: Ctx, id: FighterId, pose: Pose, opt: Draw) {
  const theme = opt.theme ?? "steampunk";
  const c = dressed(id, theme);
  const { metal, accent, steel } = LOOKS[theme];
  const b = new Brush(ctx, opt.flat ?? null, (opt.line ?? 5) * (theme === "anime" ? 0.72 : 1), LOOKS[theme].ink);
  const { flat } = b;

  const knees = [pose.legF, pose.legB].map(([a]) => polar([0, 0], a, c.thigh));
  const feet = [pose.legF, pose.legB].map(([, s], i) => polar(knees[i], s, c.shin));
  const hipY = -Math.max(feet[0][1], feet[1][1]) - 12 * c.foot + 2;

  ctx.save();
  ctx.translate(0, hipY);
  const neck = polar([0, 0], 180 - pose.lean, c.torso);
  const shoulder = polar([0, 0], 180 - pose.lean, c.torso - 14);
  const across: Point = [Math.cos((pose.lean * Math.PI) / 180), Math.sin((pose.lean * Math.PI) / 180)];
  const sF: Point = [shoulder[0] - across[0] * c.shoulder * 0.55, shoulder[1] - across[1] * c.shoulder * 0.55];
  const sB: Point = [shoulder[0] + across[0] * c.shoulder * 0.75, shoulder[1] + across[1] * c.shoulder * 0.75];

  const gloves: [string, string] = ["#fffaf0", "#cfc4b4"];
  const arm = (s: Point, [u, f]: [number, number]) => {
    const elbow = polar(s, u, c.upper);
    const hand = polar(elbow, f, c.fore);
    if (id === "bassista" && theme === "anime") {
      // Braccia nude con i polsini di spugna
      b.limb(s, elbow, c.arm, c.arm * 0.78, ...c.skin);
      b.limb(s, polar(s, u, c.upper * 0.4), c.arm * 1.15, c.arm * 1.05, ...c.sleeve);
      b.limb(elbow, hand, c.arm * 0.82, c.arm * 0.7, ...c.skin);
      b.limb(polar(elbow, f, c.fore * 0.55), polar(elbow, f, c.fore * 0.8), c.arm * 0.86, c.arm * 0.86, ...metal);
      b.circle(hand[0], hand[1], c.arm * 0.46, ...c.skin);
    } else if (id === "bassista") {
      // Braccia meccaniche con pistoni
      b.limb(s, elbow, c.arm, c.arm * 0.72, ...c.sleeve);
      b.stroke(`M${s[0]} ${s[1]}L${elbow[0]} ${elbow[1]}`, "#fff0bd", 3);
      b.limb(elbow, hand, c.arm * 0.82, c.arm * 1.08, ...steel);
      b.circle(elbow[0], elbow[1], c.arm * 0.4, ...metal);
      b.circle(hand[0], hand[1], c.arm * 0.6, ...metal);
    } else {
      b.limb(s, elbow, c.arm * 1.25, c.arm, ...c.sleeve);
      b.limb(elbow, hand, c.arm, c.arm * 0.8, ...c.sleeve);
      const cuff = polar(elbow, f, c.fore * 0.72);
      b.limb(cuff, hand, c.arm * 1.15, c.arm * 1.15, ...metal, b.line * 0.8);
      const tip = polar(hand, f, 7);
      b.circle(tip[0], tip[1], c.arm * 0.5, ...(id === "chitarrista2" ? gloves : c.skin));
      if (id === "misterx" && s === sB) {
        // Un piatto della batteria fa da scudo
        ctx.save();
        ctx.translate(...tip);
        ctx.rotate(-0.25);
        ctx.scale(0.42, 1);
        b.circle(0, 0, 50, ...c.blade);
        b.circle(0, 0, 34, c.blade[0], undefined, 2);
        b.circle(0, 0, 14, ...c.blade, 3);
        ctx.restore();
      }
    }
    return hand;
  };
  const leg = (i: number) => {
    const angles = i ? pose.legB : pose.legF;
    b.limb([i ? 7 : -7, 0], knees[i], c.leg * 1.2, c.leg * 0.86, ...c.legs);
    b.limb(knees[i], feet[i], c.leg * 0.84, c.leg * 0.6, ...c.boots);
    const cuff = polar(knees[i], angles[1], c.shin * 0.2);
    const hem = id === "cantante" ? c.legs : metal;
    b.limb(polar(knees[i], angles[1], 4), cuff, c.leg, c.leg, ...hem, b.line * 0.8);
    ctx.save();
    ctx.translate(...feet[i]);
    ctx.rotate((-angles[1] * Math.PI) / 180 / 1.6);
    if (id === "cantante") {
      hairyFoot(b, c, opt.wind + i);
      ctx.restore();
      return;
    }
    b.cel(
      new Path2D(
        `M${-c.leg * 0.42} ${-c.leg * 0.3}L${c.leg * 0.35} ${-c.leg * 0.3}Q${c.leg * 1.05} 0 ${c.leg * 1.1} 12H${-c.leg * 0.45}Z`,
      ),
      ...c.boots,
      5,
      -4,
    );
    ctx.restore();
  };

  // Falde del cappotto o mantello, trascinate dal movimento
  const sway = Math.sin(opt.wind * 0.8) * 9;
  const pull = -opt.drag * 70 - 16;
  const tails = (len: number, spread: number, k: number) => {
    const p = new Path2D();
    p.moveTo(-c.waist - 3, -14);
    p.quadraticCurveTo(-c.waist - 22 + pull * 0.4, len * 0.45, -spread + pull * k + sway, len);
    p.lineTo(-spread * 0.42 + pull * k * 0.9 + sway, len * 0.84);
    p.lineTo(-spread * 0.05 + pull * k * 0.8 + sway, len * 0.98);
    p.quadraticCurveTo(c.waist * 0.4, len * 0.4, c.waist * 0.8, -14);
    p.closePath();
    return p;
  };
  if (id === "misterx" || (id === "chitarrista2" && (theme === "steampunk" || theme === "fantasy"))) {
    const cape = new Path2D();
    cape.moveTo(sF[0] - 6, sF[1] - 12);
    const long = id === "misterx" ? 1.3 : 1;
    cape.quadraticCurveTo(-60 * long + pull * 0.7, -30, -84 * long + pull * 1.7 + sway, 104 * long);
    cape.lineTo(-52 * long + pull * 1.5 + sway, 90 * long);
    cape.lineTo(-24 + pull * 1.3 + sway, 112 * long);
    cape.quadraticCurveTo(8, 10, sB[0], sB[1] - 10);
    cape.closePath();
    b.cel(cape, ...c.cape, 16, -8);
  } else if (id === "cantante") b.cel(tails(30, 24, 0.4), ...c.coat, 6, -4);
  else if (id !== "bassista") b.cel(tails(108, 54, 1.4), ...c.coat, 12, -8);

  if (id === "bassista" && theme === "fantasy") {
    // Scudo rotondo sulla schiena
    ctx.save();
    ctx.rotate((pose.lean * Math.PI) / 180);
    ctx.translate(-52, -62);
    ctx.scale(0.62, 1);
    b.circle(0, 0, 62, ...steel);
    b.circle(0, 0, 46, "#7b2434", "#4a1220", 3);
    b.circle(0, 0, 15, ...metal, 3);
    ctx.restore();
  } else if (id === "bassista" && theme === "scifi") {
    // Zaino a razzo
    ctx.save();
    ctx.rotate((pose.lean * Math.PI) / 180);
    const flame = 34 + Math.sin(opt.wind * 6) * 10;
    b.cel(
      new Path2D(`M-70 -14Q-56 ${flame * 0.4} -56 ${flame}Q-50 ${flame * 0.3} -40 -14Z`),
      "#8fe3ff",
      "#ffffff",
      5,
      -6,
      3,
    );
    b.limb([-56, -104], [-56, -34], 44, 40, ...steel);
    b.stroke("M-76 -76H-38", accent[0], 9);
    b.cel(new Path2D("M-74 -26H-38L-32 -8H-80Z"), "#2b355c", "#141a34", 5, -3);
    ctx.restore();
  } else if (id === "bassista" && theme === "steampunk") {
    // Caldaia sulla schiena
    ctx.save();
    ctx.rotate((pose.lean * Math.PI) / 180);
    b.limb([-54, -96], [-54, -30], 50, 50, "#b9643a", "#74351c");
    b.limb([-66, -122], [-66, -160], 13, 17, ...steel);
    b.limb([-44, -120], [-44, -146], 13, 17, ...steel);
    b.stroke("M-78 -84H-30M-78 -48H-30", "#ffd2b0", 3);
    ctx.restore();
  }

  const weapon = () => {
    ctx.save();
    ctx.translate(...polar(polar(sF, pose.armF[0], c.upper), pose.armF[1], c.fore));
    ctx.rotate((-pose.weapon * Math.PI) / 180);
    drawWeapon(b, id, opt.glow ?? 0, theme);
    ctx.restore();
  };
  // Alzato sopra la testa, lo strumento passa dietro per non coprire il viso.
  const raised = pose.armF[0] > 150;
  if (raised) weapon();

  arm(sB, pose.armB);
  leg(1);
  leg(0);

  // Busto
  ctx.save();
  ctx.rotate((pose.lean * Math.PI) / 180);
  const T = c.torso;
  const [S, W] = [c.shoulder, c.waist];
  const chest = new Path2D(
    `M${-W} 8Q${-W - 2} ${-T * 0.35} ${-S} ${-T + 12}Q${-S * 0.5} ${-T - 4} 0 ${-T - 4}Q${S * 0.7} ${-T - 4} ${S * 0.95} ${-T + 14}Q${W + 8} ${-T * 0.4} ${W + 2} 8Z`,
  );
  b.cel(chest, ...c.coat, 10, -5);
  if (!flat) {
    ctx.save();
    ctx.clip(chest);
    const front = `M${S * 0.05} ${-T - 6}L${S * 0.75} ${-T - 6}L${W * 0.95} 10H${W * 0.05}Z`;
    if (id === "chitarrista1") {
      b.fill(front, "#f3e6c8");
      b.stroke(`M${W * 0.1} -44H${W + 6}M${W * 0.1} -32H${W + 6}M${W * 0.1} -20H${W + 6}`, "#6b3f20", 5);
    } else if (id === "chitarrista2") {
      b.fill(front, theme === "steampunk" ? "#caa050" : metal[0]);
      b.fill(`M${S * 0.2} ${-T - 6}L${S * 0.7} ${-T - 6}L${S * 0.5} ${-T + 34}Z`, "#fffaf0");
      b.fill(`M${S * 0.36} ${-T + 4}l8 5l-6 22l-7 -21Z`, c.cape[0]);
    } else if (id === "misterx") {
      b.fill(front, c.legs[0]);
      b.stroke(`M${W * 0.1} -52H${W + 8}M${W * 0.1} -36H${W + 8}M${W * 0.1} -20H${W + 8}`, metal[1], 4);
    } else if (id === "cantante") {
      // Maglietta con un fulmine
      b.fill(`M${S * 0.4} ${-T + 14}l-14 26h10l-7 22l22 -30h-11l9 -18Z`, accent[0]);
    } else {
      b.fill(front, "#d8c49a");
      b.stroke(`M${-S * 0.5} ${-T}L${W} -8M${S * 0.8} ${-T}L${-W * 0.3} -8`, "#43250f", 11);
      b.circle(S * 0.25, -T * 0.52, 14, ...metal, 3);
    }
    ctx.restore();
    b.stroke(chest, b.ink, b.line * 0.5);
  }
  b.limb([-W, 0], [W, 0], 14, 14, "#6b3f20", "#40230f");
  b.circle(W * 0.45, 0, 9, ...accent, b.line * 0.7);
  ctx.restore();

  if (id === "misterx") {
    // Il mantello si chiude sulle spalle
    ctx.save();
    ctx.translate(...neck);
    ctx.rotate((pose.lean * Math.PI) / 180);
    b.cel(
      new Path2D(
        `M${-S - 12} 44Q${-S - 8} -4 0 -12Q${S + 6} -4 ${S + 12} 38Q${S * 0.4} 26 6 42Q${-S * 0.5} 28 ${-S - 12} 44Z`,
      ),
      ...c.cape,
      9,
      -6,
    );
    ctx.restore();
  }

  // Testa
  ctx.save();
  ctx.translate(...neck);
  b.limb([0, 8], [3, -10], 18 + c.arm * 0.2, 17 + c.arm * 0.2, ...c.skin);
  const size = 0.86 * c.headSize;
  ctx.translate(6, -36 * size - 6);
  ctx.rotate((pose.head * Math.PI) / 180);
  ctx.scale(size, size);
  drawHead(ctx, id, opt.face, opt.wind, flat, b.line, theme);
  ctx.restore();

  // Braccio davanti
  if (!raised) weapon();
  arm(sF, pose.armF);
  if (id === "chitarrista1") b.circle(sF[0], sF[1], 15, ...metal);
  ctx.restore();
}

export function mixPose(a: Pose, b: Pose, k: number): Pose {
  const two = (p: [number, number], q: [number, number]): [number, number] => [
    lerp(p[0], q[0], k),
    lerp(p[1], q[1], k),
  ];
  return {
    lean: lerp(a.lean, b.lean, k),
    head: lerp(a.head, b.head, k),
    armF: two(a.armF, b.armF),
    armB: two(a.armB, b.armB),
    legF: two(a.legF, b.legF),
    legB: two(a.legB, b.legB),
    weapon: lerp(a.weapon, b.weapon, k),
  };
}

const pose = (
  lean: number,
  head: number,
  armF: [number, number],
  armB: [number, number],
  legF: [number, number],
  legB: [number, number],
  weapon: number,
): Pose => ({ lean, head, armF, armB, legF, legB, weapon });

export const POSES = {
  stand: pose(2, 0, [8, 82], [18, 40], [12, 2], [-12, -10], 156),
  guard: pose(12, -4, [10, 78], [48, 108], [38, -4], [-28, -46], 142),
  dash: pose(48, -30, [-62, -48], [52, 96], [72, 6], [-46, -88], -72),
  windup: pose(-8, 6, [206, 192], [66, 104], [34, -6], [-30, -40], 236),
  slash: pose(34, -14, [74, 88], [-48, -30], [56, -2], [-44, -58], 84),
  uppercut: pose(-10, -6, [128, 152], [-40, -10], [46, 0], [-26, -44], 160),
  lock: pose(30, -14, [64, 96], [58, 104], [60, -4], [-48, -62], 138),
  block: pose(-8, 6, [62, 128], [70, 118], [40, 8], [-34, -36], 176),
  leap: pose(20, -10, [204, 190], [122, 150], [84, 4], [16, -78], 232),
  smash: pose(46, -20, [52, 38], [58, 30], [74, -22], [-20, -76], 60),
  charge: pose(-14, 4, [40, 92], [58, 86], [36, -8], [-38, -46], 92),
  fire: pose(16, -4, [82, 90], [70, 84], [54, -4], [-46, -56], 90),
  hurt: pose(-34, -18, [-70, -96], [58, 96], [48, 30], [20, -20], -110),
  tumble: pose(-64, -20, [-120, -150], [130, 158], [92, 40], [54, 6], -130),
  draw: pose(30, -12, [-26, 24], [46, 20], [66, -8], [-52, -70], -96),
  after: pose(26, -8, [86, 94], [-52, -36], [64, -4], [-48, -66], 98),
  kneel: pose(28, 22, [28, 10], [40, 28], [78, -6], [4, -86], 76),
  down: pose(84, 6, [96, 88], [104, 92], [-84, -90], [-80, -86], 92),
  victory: pose(-4, -6, [204, 186], [-42, 44], [18, 2], [-20, -14], 214),
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;
