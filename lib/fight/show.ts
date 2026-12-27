import { themeInfo, type Theme } from "../themes";
import { FIGHTERS, POSES, dressed, drawFighter, mixPose, type Face, type FighterId, type PoseName } from "./cast";
import { INK, clamp, easeIn, easeInOut, easeOut, lerp, noise, puff, span, type Ctx } from "./draw";
import { LOOKS, spark } from "./look";
import { SKIES, drawGround, drawScenery } from "./places";

/**
 * Il combattimento è una funzione del tempo: `drawFight` disegna un fotogramma qualsiasi senza ricordare nulla.
 * Il vincitore è il personaggio legato alla prima canzone in classifica.
 */
export type FightCast = {
  /** Tutti e cinque i personaggi, dal vincitore al quinto. */
  roles: FighterId[];
  /** Canzone di ogni ruolo; vuota se in classifica ce ne sono meno di cinque. */
  songs: string[];
  /** Tutte le canzoni al primo posto: più di una in caso di parità. */
  winners: string[];
  seed: number;
  theme: Theme;
};

type Ease = (k: number) => number;
type Key = [
  t: number,
  x: number,
  y: number,
  pose: PoseName,
  face: Face,
  ease?: Ease,
  extra?: { dir?: 1 | -1; glow?: number; spin?: number },
];

const linear: Ease = (k) => k;
const INTRO = 2.7;
/** La mischia a cinque, prima dello zero: ne escono il quinto e il quarto. */
const MELEE = 4.1;
const BRAWL = 9;
const FINALE = 2.8;
const HOLD = 0.11;

const WINNER: Key[] = [
  [-4.1, 440, 0, "stand", "calm", linear, { dir: 1 }],
  [-3.5, 440, 0, "guard", "angry", easeInOut],
  [-2.65, 440, 0, "guard", "angry"],
  [-2.45, 470, 0, "lock", "shout", easeIn],
  [-1.6, 455, 0, "lock", "angry"],
  [-1.35, 420, 0, "windup", "angry", easeOut],
  [-1.2, 500, 0, "slash", "shout", easeIn],
  [-0.7, 500, 0, "slash", "angry"],
  [-0.2, 450, 0, "guard", "angry", easeInOut, { dir: -1 }],
  [0, 440, 0, "stand", "calm", linear, { dir: -1 }],
  [0.7, 440, 0, "guard", "angry", easeInOut],
  [0.95, 455, 0, "windup", "angry", easeOut],
  [1.15, 290, 0, "dash", "shout", easeIn],
  [1.3, 170, 0, "lock", "shout"],
  [1.45, 205, 0, "windup", "angry", easeOut],
  [1.55, 185, 0, "slash", "shout", easeIn],
  [1.7, 210, 0, "block", "angry", easeOut],
  [1.85, 185, 0, "uppercut", "shout", easeIn],
  [2.0, 215, 0, "windup", "angry", easeOut],
  [2.1, 185, 0, "slash", "shout", easeIn],
  [2.35, 200, 0, "block", "angry"],
  [2.55, 330, 70, "hurt", "hurt", easeOut],
  [2.85, 430, 0, "guard", "angry", easeOut],
  [3.7, 430, 0, "guard", "angry"],
  [3.85, 420, 0, "kneel", "angry", easeOut],
  [4.2, 130, 430, "leap", "shout", easeOut],
  [4.35, 30, 420, "leap", "shout"],
  [4.55, -270, 0, "smash", "shout", easeIn],
  [4.8, -270, 0, "smash", "angry"],
  [5.0, -270, 0, "guard", "angry", easeInOut, { dir: 1 }],
  [5.15, -250, 0, "dash", "shout", easeIn],
  [5.3, -222, 0, "lock", "shout"],
  [6.0, -212, 0, "lock", "shout"],
  [6.2, -390, 30, "block", "angry", easeOut],
  [6.4, -420, 0, "draw", "angry", easeOut],
  [6.9, -430, 0, "draw", "angry", linear, { glow: 1 }],
  [7.0, 360, 0, "after", "angry"],
  [8.1, 380, 0, "after", "calm", easeOut],
  [8.6, 380, 0, "stand", "calm", easeInOut],
  [9, 380, 0, "victory", "smile", easeOut],
];
const SECOND: Key[] = [
  [-4.1, 0, 0, "stand", "calm", linear, { dir: -1 }],
  [-3.5, 0, 0, "guard", "angry", easeInOut],
  [-2.9, 0, 0, "guard", "angry"],
  [-2.7, 0, 0, "block", "angry", easeOut],
  [-2.45, 40, 0, "block", "hurt", easeOut],
  [-2.2, 30, 0, "windup", "angry", easeOut],
  [-2.05, -10, 0, "slash", "shout", easeIn],
  [-1.5, 0, 0, "after", "angry", easeOut],
  [-0.4, 0, 0, "guard", "angry", easeInOut, { dir: 1 }],
  [0, 0, 0, "stand", "calm", linear, { dir: 1 }],
  [0.7, 0, 0, "guard", "angry", easeInOut],
  [1.0, 0, 0, "kneel", "angry", easeOut],
  [1.4, 0, 430, "leap", "shout", easeOut],
  [2.15, 10, 470, "leap", "angry"],
  [2.35, 0, 0, "smash", "shout", easeIn],
  [2.65, 0, 0, "smash", "angry"],
  [2.9, 0, 0, "guard", "angry", easeInOut, { dir: -1 }],
  [3.6, 0, 0, "guard", "angry"],
  [3.8, 10, 0, "block", "angry", easeOut],
  [4.35, 190, 0, "block", "hurt", easeOut],
  [4.75, 210, 0, "guard", "angry", easeInOut],
  [5.0, 220, 0, "windup", "angry", easeOut],
  [5.15, 160, 0, "dash", "shout", easeIn],
  [5.3, 112, 0, "lock", "shout"],
  [6.0, 102, 0, "lock", "shout"],
  [6.2, 300, 30, "block", "angry", easeOut],
  [6.4, 330, 0, "draw", "angry", easeOut],
  [6.9, 340, 0, "draw", "shout", linear, { glow: 1 }],
  [7.0, -360, 0, "after", "angry"],
  [7.95, -375, 0, "after", "angry", easeOut],
  [8.05, -375, 0, "hurt", "hurt", easeOut],
  [8.35, -375, 0, "kneel", "hurt", easeIn],
  [8.8, -390, 0, "down", "out", easeIn],
  [9, -390, 0, "down", "out"],
];
const THIRD: Key[] = [
  [-4.1, -440, 0, "stand", "calm", linear, { dir: 1 }],
  [-3.5, -440, 0, "guard", "angry", easeInOut],
  [-2.25, -440, 0, "guard", "angry"],
  [-2, -330, 0, "dash", "shout", easeIn],
  [-1.8, -290, 0, "uppercut", "shout", easeOut],
  [-1.2, -300, 0, "uppercut", "angry"],
  [-0.3, -440, 0, "guard", "angry", easeInOut],
  [0, -440, 0, "stand", "calm", linear, { dir: 1 }],
  [0.7, -440, 0, "guard", "angry", easeInOut],
  [0.95, -455, 0, "windup", "angry", easeOut],
  [1.15, -290, 0, "dash", "shout", easeIn],
  [1.3, -170, 0, "lock", "shout"],
  [1.45, -200, 0, "block", "angry", easeOut],
  [1.58, -205, 0, "block", "hurt"],
  [1.7, -185, 0, "slash", "shout", easeIn],
  [1.85, -210, 0, "block", "hurt", easeOut],
  [2.0, -205, 0, "windup", "angry", easeOut],
  [2.1, -185, 0, "slash", "shout", easeIn],
  [2.35, -200, 0, "block", "angry"],
  [2.6, -330, 150, "tumble", "hurt", easeOut],
  [2.85, -450, 0, "kneel", "hurt", easeIn],
  [3.1, -450, 0, "charge", "angry", easeInOut],
  [3.7, -450, 0, "charge", "shout", linear, { glow: 1 }],
  [3.82, -440, 0, "fire", "shout", easeOut, { glow: 1 }],
  [4.4, -455, 0, "fire", "shout", linear, { glow: 1 }],
  [4.55, -450, 0, "hurt", "hurt"],
  [5.25, -1500, 900, "tumble", "hurt", easeOut, { spin: -1000 }],
  [9, -1500, 900, "tumble", "hurt", linear, { spin: -1000 }],
];
const FOURTH: Key[] = [
  [-4.1, 840, 0, "stand", "calm", linear, { dir: -1 }],
  [-3.5, 840, 0, "guard", "angry", easeInOut],
  [-2.9, 860, 0, "windup", "angry", easeOut],
  [-2.65, 760, 0, "dash", "shout", easeIn],
  [-2.45, 700, 0, "lock", "shout"],
  [-1.6, 690, 0, "lock", "shout"],
  [-1.35, 680, 0, "block", "angry", easeOut],
  [-1.2, 690, 0, "block", "hurt"],
  [-0.5, 1900, 900, "tumble", "hurt", easeOut, { spin: -1000 }],
  [9, 1900, 900, "tumble", "hurt", linear, { spin: -1000 }],
];
const FIFTH: Key[] = [
  [-4.1, -840, 0, "stand", "calm", linear, { dir: 1 }],
  [-3.6, -840, 0, "guard", "angry", easeInOut],
  [-3.35, -840, 0, "kneel", "angry", easeOut],
  [-2.9, -430, 430, "leap", "shout", easeOut],
  [-2.65, -170, 0, "smash", "shout", easeIn],
  [-2.3, -165, 0, "guard", "angry", easeInOut],
  [-2.05, -160, 0, "hurt", "hurt", easeOut],
  [-1.85, -190, 0, "hurt", "hurt"],
  [-1, 700, 1500, "tumble", "hurt", easeOut, { spin: 900 }],
  [9, 700, 1500, "tumble", "hurt", linear, { spin: 900 }],
];
const TRACKS = [WINNER, SECOND, THIRD, FOURTH, FIFTH];
/** Oltre questa altezza il personaggio è volato via. */
const GONE = 890;

/** Colpi: istante, posizione e forza. Quelli forti fermano l'azione e mostrano la tavola a inchiostro. */
const HITS: [t: number, x: number, y: number, strong: boolean][] = [
  [-2.65, -80, 150, true],
  [-2.45, 580, 200, false],
  [-2.05, -120, 200, false],
  [-1.85, -215, 210, true],
  [-1.2, 640, 200, true],
  [1.3, 0, 190, true],
  [1.55, 0, 200, false],
  [1.7, 10, 180, false],
  [1.85, -10, 230, false],
  [2.1, 0, 200, false],
  [2.36, 60, 10, true],
  [4.55, -430, 90, true],
  [5.3, -55, 200, true],
  [6.0, -55, 200, false],
  [8.0, -375, 190, false],
];
const HOLDS = HITS.filter((h) => h[3]).map((h) => h[0]);

const CAMERA: [t: number, x: number, y: number, w: number, h: number, ease?: Ease][] = [
  [-4.1, 0, 270, 2150, 860],
  [-3.4, 0, 250, 1950, 800, easeInOut],
  [-2.9, -300, 290, 1200, 760, easeInOut],
  [-2.65, -100, 210, 800, 500, easeIn],
  [-2.1, -120, 200, 720, 440],
  [-1.85, -210, 220, 760, 480, easeIn],
  [-1.6, 150, 260, 1500, 760, easeInOut],
  [-1.3, 570, 210, 760, 460, easeInOut],
  [-0.9, 640, 230, 860, 520, easeOut],
  [-0.2, 0, 250, 1500, 760, easeInOut],
  [0, 0, 260, 1500, 860],
  [0.9, 0, 210, 1150, 640, easeInOut],
  [1.3, 0, 200, 900, 520, easeIn],
  [2.05, 0, 200, 780, 470],
  [2.3, 0, 260, 1000, 640, easeOut],
  [2.9, 0, 210, 1150, 640, easeOut],
  [3.0, -330, 200, 620, 430, easeInOut],
  [3.7, -360, 200, 520, 380],
  [3.9, -40, 250, 1200, 700, easeOut],
  [4.4, -120, 280, 1100, 760],
  [4.55, -300, 200, 760, 520, easeIn],
  [5.0, -120, 210, 900, 560, easeInOut],
  [5.3, -55, 200, 640, 420, easeIn],
  [5.95, -55, 215, 470, 330],
  [6.3, -45, 220, 1150, 600, easeOut],
  [6.9, -45, 200, 1050, 520],
  [7.0, 0, 210, 1320, 600],
  [8.0, 0, 210, 1240, 580],
  [8.6, -30, 210, 1240, 580, easeInOut],
  [9, 40, 230, 1150, 600, easeInOut],
];

export const FIGHT_SECONDS = INTRO + MELEE + BRAWL + HOLDS.length * HOLD + FINALE;

function sample(track: Key[], t: number) {
  let i = 1;
  while (i < track.length - 1 && t > track[i][0]) i++;
  const [a, b] = [track[i - 1], track[i]];
  const k = (b[5] ?? linear)(span(t, a[0], b[0]));
  let dir: 1 | -1 = 1;
  for (const key of track) if (key[0] <= t || key === track[0]) dir = key[6]?.dir ?? dir;
  return {
    x: lerp(a[1], b[1], k),
    y: lerp(a[2], b[2], k),
    pose: mixPose(POSES[a[3]], POSES[b[3]], k),
    face: k > 0.5 ? b[4] : a[4],
    dir,
    glow: lerp(a[6]?.glow ?? 0, b[6]?.glow ?? 0, k),
    spin: lerp(a[6]?.spin ?? 0, b[6]?.spin ?? 0, k),
  };
}

/* ---------- Fondali ed effetti ---------- */

/** Linee di concentrazione che convergono su un punto. */
function focusLines(
  ctx: Ctx,
  W: number,
  H: number,
  cx: number,
  cy: number,
  inner: number,
  color: string,
  beat: number,
  count = 90,
) {
  const R = Math.hypot(W, H);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const a = ((i + noise(i + beat * 13)) / count) * Math.PI * 2;
    const r = inner * (0.8 + noise(i * 3 + beat) * 0.9);
    const w = 0.004 + noise(i * 7 + beat) * 0.016;
    ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
    ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
  }
  ctx.fill();
}

function sky(ctx: Ctx, W: number, H: number, horizon: number, theme: Theme) {
  const g = ctx.createLinearGradient(0, horizon - Math.max(H * 0.8, 500), 0, horizon);
  for (const [at, color] of SKIES[theme]) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function note(ctx: Ctx, x: number, y: number, size: number, angle: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.35;
  const p = new Path2D("M-1 3.2A1.7 1.25 -20 1 1 0 2V-4L4.6 -5.2V1.8A1.7 1.25 -20 1 1 3.6 0.7V-2.8L1 -2V3Z");
  ctx.stroke(p);
  ctx.fill(p);
  ctx.restore();
}

function beam(ctx: Ctx, x0: number, x1: number, y: number, t: number, power: number, color: string) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [w, a, c] of [
    [92, 0.35, color],
    [54, 0.6, color],
    [22, 0.95, "#fff6d8"],
  ] as [number, number, string][]) {
    ctx.globalAlpha = a * power;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    for (let s = 0; s <= 24; s++) {
      const k = s / 24;
      ctx.lineTo(
        lerp(x0, x1, k),
        y - w * power * (0.35 + 0.65 * Math.min(1, k * 5)) * (0.8 + 0.2 * Math.sin(k * 26 - t * 46)),
      );
    }
    for (let s = 24; s >= 0; s--) {
      const k = s / 24;
      ctx.lineTo(
        lerp(x0, x1, k),
        y + w * power * (0.35 + 0.65 * Math.min(1, k * 5)) * (0.8 + 0.2 * Math.sin(k * 26 - t * 46 + 2)),
      );
    }
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    const k = (t * 2.4 + i / 9) % 1;
    note(
      ctx,
      lerp(x0, x1, k),
      y + Math.sin(k * 12 + i) * 70 * power,
      7,
      Math.sin(i + t * 9) * 0.5,
      i % 2 ? "#fff6d8" : color,
    );
  }
}

function impact(ctx: Ctx, x: number, y: number, age: number, strong: boolean, seed: number, theme: Theme) {
  const life = strong ? 0.6 : 0.34;
  if (age < 0 || age > life) return;
  const k = age / life;
  const size = strong ? 1.7 : 1;
  ctx.save();
  ctx.translate(x, -y);
  if (k < 0.45) {
    const star = (r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 20; i++) {
        const rr = i % 2 ? r * 0.36 : r * (0.65 + noise(seed + i) * 0.7);
        ctx.lineTo(Math.cos((i / 20) * Math.PI * 2) * rr, Math.sin((i / 20) * Math.PI * 2) * rr);
      }
      ctx.closePath();
      ctx.fill();
    };
    const r = 120 * size * easeOut(k / 0.45);
    ctx.globalAlpha = 1 - k / 0.5;
    star(r * 1.25, "#f0672a");
    star(r, "#ffd45c");
    star(r * 0.6, "#fffbe8");
  }
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = "#fff1c4";
  ctx.lineWidth = 12 * (1 - k) + 1;
  ctx.beginPath();
  if (y < 60) ctx.ellipse(0, 0, 520 * easeOut(k), 70 * easeOut(k), 0, 0, 7);
  else ctx.arc(0, 0, 190 * size * easeOut(k), 0, 7);
  ctx.stroke();
  // Scintille e piccoli ingranaggi
  for (let i = 0; i < (strong ? 22 : 11); i++) {
    const a = noise(seed + i * 3) * Math.PI * 2;
    const v = (160 + noise(seed + i) * 330) * size;
    const [sx, sy] = [Math.cos(a) * v * easeOut(k), Math.sin(a) * v * easeOut(k) + 260 * k * k];
    if (strong && i % 4 === 0) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(k * 9 + i);
      ctx.fillStyle = LOOKS[theme].metal[0];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      const g = spark(theme, 13, 8);
      ctx.stroke(g);
      ctx.fill(g, "evenodd");
      ctx.restore();
    } else {
      ctx.strokeStyle = i % 2 ? "#ffd45c" : "#fff6d8";
      ctx.lineWidth = 5 * (1 - k);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - Math.cos(a) * 34 * (1 - k), sy - Math.sin(a) * 34 * (1 - k));
      ctx.stroke();
    }
  }
  ctx.restore();
  if (y < 60)
    for (let i = 0; i < 14; i++)
      puff(ctx, x + (i - 6.5) * 60 * easeOut(k), -14 - noise(i + seed) * 60 * k, 16 + 34 * k, 0.75 * (1 - k));
}

/** Scia a mezzaluna di un fendente. */
function crescent(ctx: Ctx, x: number, y: number, dir: number, age: number, color: string) {
  const k = age / 0.2;
  if (k < 0 || k > 1) return;
  ctx.save();
  ctx.translate(x, -y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = 1 - k;
  const from = -2.2 + k * 1.1;
  for (const [r, w, c] of [
    [235, 46, color],
    [226, 24, "#fff8e2"],
  ] as [number, number, string][]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(0, 0, r, from, 0.55);
    ctx.arc(-w * 0.75, w * 0.3, r - w * 0.25, 0.5, from, true);
    ctx.fill();
  }
  ctx.restore();
}

function fitText(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  maxLines: number,
  theme: Theme,
  fromBottom = false,
) {
  let lines: string[] = [];
  let s = size;
  for (; s > 13; s *= 0.9) {
    ctx.font = `${s}px "${themeInfo(theme).font}", serif`;
    lines = [""];
    for (const word of text.split(/\s+/)) {
      const last = lines[lines.length - 1];
      const next = last ? `${last} ${word}` : word;
      if (last && ctx.measureText(next).width > maxWidth) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) break;
  }
  const start = fromBottom ? y - (lines.length - 1) * s * 1.05 : y;
  lines.forEach((line, i) => {
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = s * 0.24;
    ctx.strokeText(line, x, start + i * s * 1.05);
    ctx.fillStyle = LOOKS[theme].text;
    ctx.fillText(line, x, start + i * s * 1.05);
  });
  return start + lines.length * s * 1.05;
}

/* ---------- Le tre parti ---------- */

function intro(ctx: Ctx, W: number, H: number, t: number, cast: FightCast) {
  ctx.fillStyle = "#120809";
  ctx.fillRect(0, 0, W, H);
  const wide = W > H;
  // L'ordine delle vignette non deve anticipare la classifica.
  const order = cast.roles.map((_, i) => i).sort((a, b) => noise(cast.seed + a * 7) - noise(cast.seed + b * 7));
  const step = 0.42;
  order.forEach((role, i) => {
    const k = easeOut(span(t, i * step, i * step + 0.28));
    if (k === 0) return;
    const id = cast.roles[role];
    const c = dressed(id, cast.theme);
    const [long, across] = wide ? [W / order.length, H] : [H / order.length, W];
    const slant = wide ? W * 0.03 : H * 0.02;
    const gap = Math.min(W, H) * 0.008;
    const slide = (1 - k) * across * (i % 2 ? 1 : -1);
    const [a, b] = [i * long + gap, (i + 1) * long - gap];
    const lo = i === 0 ? -slant * 2 : a;
    const hi = i === order.length - 1 ? b + slant * 2 : b;
    ctx.save();
    ctx.translate(wide ? 0 : slide, wide ? slide : 0);
    ctx.beginPath();
    if (wide) {
      ctx.moveTo(lo + slant, 0);
      ctx.lineTo(hi + slant, 0);
      ctx.lineTo(hi - slant, H);
      ctx.lineTo(lo - slant, H);
    } else {
      ctx.moveTo(0, lo + slant);
      ctx.lineTo(W, lo - slant);
      ctx.lineTo(W, hi - slant);
      ctx.lineTo(0, hi + slant);
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const cx = wide ? (a + b) / 2 : W * (i % 2 ? 0.66 : 0.34);
    const cy = wide ? H * 0.42 : (a + b) / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(long, across) * 0.7);
    g.addColorStop(0, "#fff0c2");
    g.addColorStop(0.35, c.aura);
    g.addColorStop(1, c.coat[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    focusLines(ctx, W, H, cx, cy, Math.min(long, across) * 0.42, "rgb(26 13 10 / 0.75)", Math.floor(t * 12) + i, 70);
    const s = wide ? Math.min(H / 400, long / 170) : Math.min(long / 190, W / 420);
    const drift = (t - i * step) * 8;
    ctx.translate(cx + (i % 2 ? drift : -drift), cy + (wide ? 262 : 268) * s);
    ctx.scale((wide ? i > 2 : i % 2) ? -s : s, s);
    drawFighter(ctx, id, POSES.guard, {
      face: i % 2 ? "shout" : "angry",
      wind: t * 9 + i,
      drag: 0.5,
      line: 4,
      theme: cast.theme,
    });
    ctx.restore();
    const song = cast.songs[role];
    if (song) {
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      if (wide) fitText(ctx, song, cx - slant * 0.6, H * 0.92, long * 0.74, H * 0.075, 2, cast.theme, true);
      else fitText(ctx, song, W * (i % 2 ? 0.27 : 0.73), cy, W * 0.46, H * 0.036, 3, cast.theme);
    }
    ctx.restore();
  });
}

function brawl(ctx: Ctx, W: number, H: number, t: number, frozen: boolean, cast: FightCast) {
  const colors = cast.roles.map((id) => dressed(id, cast.theme).aura);

  // Taglio incrociato: schermo nero e due lame di luce
  if (t > 6.99 && t < 7.32) {
    const k = span(t, 6.99, 7.32);
    ctx.fillStyle = "#0b0508";
    ctx.fillRect(0, 0, W, H);
    const L = Math.hypot(W, H);
    [0.32, -0.42].forEach((a, i) => {
      const grow = easeOut(span(k, i * 0.22, i * 0.22 + 0.4));
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(a);
      for (const [w, c] of [
        [0.05, colors[i]],
        [0.02, "#fffbe8"],
      ] as [number, string][]) {
        const half = H * w * (1 - k * 0.7);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-L * 0.6, 0);
        ctx.quadraticCurveTo(lerp(-L * 0.6, 0, grow), -half, lerp(-L * 0.6, L * 0.6, grow), 0);
        ctx.quadraticCurveTo(lerp(-L * 0.6, 0, grow), half, -L * 0.6, 0);
        ctx.fill();
      }
      ctx.restore();
    });
    return;
  }

  let c = 1;
  while (c < CAMERA.length - 1 && t > CAMERA[c][0]) c++;
  const [p, q] = [CAMERA[c - 1], CAMERA[c]];
  const k = (q[5] ?? linear)(span(t, p[0], q[0]));
  const [camX, camY, camW, camH] = [1, 2, 3, 4].map((i) => lerp(p[i] as number, q[i] as number, k));
  // Sugli schermi verticali le inquadrature strette si avvicinano di più, quelle larghe tengono dentro tutti.
  const crop = W < H ? clamp(0.72 + (camW - 900) / 1300, 0.72, 0.98) : 1;
  const scale = Math.min(W / (camW * crop), H / camH);

  let shake = 0;
  for (const [ht, , , strong] of HITS) if (t >= ht) shake += (strong ? 26 : 9) * Math.max(0, 1 - (t - ht) / 0.4);
  if (t > 3.8 && t < 4.4) shake += 7;
  if (t > 5.3 && t < 6) shake += 4;
  const beat = Math.floor(t * 40);
  const [ox, oy] = [(noise(beat) - 0.5) * shake, (noise(beat + 50) - 0.5) * shake];

  const actors = TRACKS.map((track, i) => {
    const now = sample(track, t);
    const before = sample(track, t - 0.03);
    return { ...now, id: cast.roles[i], vx: (now.x - before.x) / 0.03, vy: (now.y - before.y) / 0.03 };
  });
  const world = () => {
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.translate(-camX + ox, camY + oy);
  };
  const drawActor = (i: number, at = actors[i], flat: string | null = null) => {
    const { id } = actors[i];
    ctx.save();
    ctx.translate(at.x, -at.y);
    ctx.scale(at.dir, 1);
    if (at.spin) {
      ctx.translate(0, -150);
      ctx.rotate((at.spin * Math.PI) / 180);
      ctx.translate(0, 150);
    }
    const drag = clamp((actors[i].vx * at.dir) / 900, -0.5, 1.2) + (t > 7.3 ? 0.35 : 0.12);
    drawFighter(ctx, id, at.pose, { face: at.face, wind: t * 7 + i * 2, drag, flat, glow: at.glow, theme: cast.theme });
    ctx.restore();
  };
  // Chi è volato via non si disegna più.
  const order = [4, 3, 2, 1, 0].filter((i) => actors[i].y < GONE);

  // Tavola a inchiostro nell'istante dei colpi forti
  if (frozen) {
    const hit = HITS.reduce((a, b) => (b[3] && Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a), HITS[0]);
    ctx.fillStyle = "#f6e6bf";
    ctx.fillRect(0, 0, W, H);
    focusLines(
      ctx,
      W,
      H,
      W / 2 + (hit[1] - camX) * scale,
      H / 2 + (camY - hit[2]) * scale,
      110 * scale,
      INK,
      hit[0],
      130,
    );
    ctx.save();
    world();
    order.forEach((i) => drawActor(i, actors[i], "#b3291c"));
    ctx.restore();
    return;
  }

  const locked = t > 5.36 && t < 5.98;
  if (locked) {
    // Duello ravvicinato: lo sfondo diventa pura velocità
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.5, "#fff3cd");
    g.addColorStop(1, colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    focusLines(ctx, W, H, W / 2, H / 2, Math.min(W, H) * 0.42, "rgb(26 13 10 / 0.8)", Math.floor(t * 14), 110);
  } else sky(ctx, W, H, H / 2 + camY * scale, cast.theme);

  ctx.save();
  world();
  if (!locked) {
    drawScenery(ctx, camX, t, cast.theme);
    drawGround(ctx, camX, cast.theme);
    for (const i of order) {
      const a = actors[i];
      ctx.fillStyle = "rgb(16 6 6 / 0.4)";
      ctx.beginPath();
      ctx.ellipse(a.x, 2, Math.max(20, 84 - a.y * 0.1), Math.max(4, 15 - a.y * 0.02), 0, 0, 7);
      ctx.fill();
    }
  }

  for (const i of order) {
    const a = actors[i];
    const speed = Math.hypot(a.vx, a.vy);
    if (speed > 650 && !locked) {
      [0.075, 0.05, 0.025].forEach((back, n) => {
        ctx.globalAlpha = 0.13 + n * 0.09;
        drawActor(i, { ...actors[i], ...sample(TRACKS[i], t - back) }, colors[i]);
      });
      ctx.globalAlpha = 1;
      if (a.y < 20)
        for (let s = 0; s < 6; s++)
          puff(ctx, a.x - Math.sign(a.vx) * (30 + s * 34), -8 - noise(beat + s) * 26, 12 + s * 5, 0.5 - s * 0.07);
    }
    if (a.glow > 0.05) {
      // Aura a fiamme
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = a.glow * 0.55;
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      for (let s = 0; s <= 26; s++) {
        const u = s / 26;
        const r = 1 + (s % 2) * (0.28 + noise(s + beat * 0.5) * 0.35) * a.glow;
        ctx.lineTo(a.x + Math.cos(Math.PI * (1 + u)) * 115 * r, -Math.sin(Math.PI * u) * 330 * r);
      }
      ctx.fill();
      ctx.restore();
    }
    drawActor(i);
  }

  // Raggio sonoro del terzo personaggio
  if (t > 3.82 && t < 4.5)
    beam(
      ctx,
      -205,
      actors[1].x - 50,
      -205,
      t,
      easeOut(span(t, 3.82, 3.92)) * (1 - easeIn(span(t, 4.35, 4.5))),
      colors[2],
    );
  if (t > 3.9 && t < 4.4) impact(ctx, actors[1].x - 70, 200, ((t - 3.9) % 0.17) * 1.2, false, beat, cast.theme);
  if (locked) impact(ctx, -55, 200, (t - 5.36) % 0.16, false, beat, cast.theme);

  for (const [i, ht, x, y, dir] of [
    [4, -2.65, -170, 170, 1],
    [3, -2.45, 700, 190, -1],
    [0, -2.45, 470, 190, 1],
    [1, -2.05, -20, 190, -1],
    [2, -1.85, -290, 200, 1],
    [0, -1.2, 510, 190, 1],
    [0, 1.3, 130, 190, -1],
    [2, 1.3, -130, 190, 1],
    [0, 1.55, 130, 190, -1],
    [2, 1.7, -130, 190, 1],
    [0, 1.85, 130, 210, -1],
    [0, 2.1, 130, 190, -1],
    [1, 2.35, 0, 160, 1],
    [0, 4.55, -260, 160, -1],
    [0, 5.3, -190, 190, 1],
    [1, 5.3, 80, 190, -1],
  ])
    crescent(ctx, x, y, dir, t - ht + 0.04, colors[i]);
  HITS.forEach(([ht, x, y, strong], i) => impact(ctx, x, y, t - ht, strong, i * 31, cast.theme));

  // Chi vola via sparisce nel cielo con uno scintillio
  ctx.restore();
  for (const [from, x] of [
    [-1.25, 0.62],
    [-0.7, 0.9],
    [5.0, 0.1],
  ]) {
    const star = span(t, from, from + 0.35);
    if (star <= 0 || star >= 1) continue;
    const r = Math.sin(star * Math.PI) * Math.min(W, H) * 0.09;
    ctx.save();
    ctx.translate(W * x, H * 0.12);
    ctx.rotate(star);
    ctx.fillStyle = "#fffbe0";
    ctx.beginPath();
    for (let i = 0; i < 8; i++)
      ctx.lineTo(
        Math.cos((i * Math.PI) / 4) * (i % 2 ? r * 0.16 : r),
        Math.sin((i * Math.PI) / 4) * (i % 2 ? r * 0.16 : r),
      );
    ctx.fill();
    ctx.restore();
  }
  // Bande da cinema prima del colpo decisivo
  const bars = Math.min(easeOut(span(t, 6.3, 6.6)), 1 - span(t, 8, 8.3)) * H * 0.11;
  if (bars > 0) {
    ctx.fillStyle = "#0b0508";
    ctx.fillRect(0, 0, W, bars);
    ctx.fillRect(0, H - bars, W, bars);
  }
}

function finale(ctx: Ctx, W: number, H: number, t: number, cast: FightCast) {
  const c = dressed(cast.roles[0], cast.theme);
  const wide = W > H;
  const [cx, cy] = wide ? [W * 0.7, H * 0.55] : [W * 0.5, H * 0.4];
  const R = Math.hypot(W, H);
  ctx.fillStyle = LOOKS[cast.theme].stage;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = c.aura;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + t * 0.25;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.lineTo(cx + Math.cos(a + 0.2) * R, cy + Math.sin(a + 0.2) * R);
  }
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-t * 0.4);
  ctx.fillStyle = "#fff6d6";
  ctx.fill(spark(cast.theme, Math.min(W, H) * 0.46, 20), "evenodd");
  ctx.restore();

  for (let i = 0; i < 34; i++) {
    const k = (noise(i) + t * (0.2 + noise(i + 9) * 0.25)) % 1;
    const [x, y] = [noise(i * 5) * W + Math.sin(t * 2 + i) * 20, k * H * 1.2 - H * 0.1];
    const r = Math.min(W, H) * (0.012 + noise(i * 2) * 0.02);
    if (i % 3 === 0) note(ctx, x, y, r * 0.38, Math.sin(t * 3 + i) * 0.6, "#2a1610");
    else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 2 + i);
      ctx.fillStyle = LOOKS[cast.theme].confetti[i % 2];
      ctx.fill(spark(cast.theme, r, 9), "evenodd");
      ctx.restore();
    }
  }

  const pop = easeOut(span(t, 0, 0.35));
  // I piedi del cantante devono vedersi tutti.
  const barefoot = cast.roles[0] === "cantante";
  const s = (wide ? H / 520 : Math.min(W / 400, H / 760)) * lerp(1.35, 1, pop);
  ctx.save();
  ctx.translate(cx, H * (wide ? (barefoot ? 0.95 : 1.06) : barefoot ? 0.63 : 0.7));
  ctx.scale(-s, s);
  drawFighter(ctx, cast.roles[0], POSES.victory, {
    face: "smile",
    wind: t * 6,
    drag: 0.6,
    glow: 0.4,
    line: 4.5,
    theme: cast.theme,
  });
  ctx.restore();

  const say = easeOut(span(t, 0.3, 0.6));
  if (say > 0) {
    ctx.save();
    ctx.globalAlpha = say;
    ctx.translate((1 - say) * -W * 0.2, 0);
    ctx.textBaseline = "alphabetic";
    const tie = cast.winners.length > 1;
    const text = cast.winners.join(" e ");
    if (wide) {
      ctx.textAlign = "left";
      const y = fitText(
        ctx,
        tie ? "Primo posto a pari merito" : "Vince",
        W * 0.06,
        H * 0.36,
        W * 0.42,
        H * 0.09,
        2,
        cast.theme,
      );
      fitText(ctx, text, W * 0.06, y + H * 0.05, W * 0.44, H * 0.15, 4, cast.theme);
    } else {
      const g = ctx.createLinearGradient(0, H * 0.62, 0, H * 0.74);
      g.addColorStop(0, "transparent");
      g.addColorStop(1, "#2a0f12");
      ctx.fillStyle = g;
      ctx.fillRect(-W, H * 0.62, W * 3, H);
      ctx.textAlign = "center";
      const y = fitText(
        ctx,
        tie ? "Primo posto a pari merito" : "Vince",
        W / 2,
        H * 0.755,
        W * 0.86,
        H * 0.042,
        2,
        cast.theme,
      );
      fitText(ctx, text, W / 2, y + H * 0.025, W * 0.88, H * 0.066, 3, cast.theme);
    }
    ctx.restore();
  }
}

/** Disegna l'istante `t` (secondi) del combattimento su un'area W x H. */
export function drawFight(ctx: Ctx, W: number, H: number, t: number, cast: FightCast) {
  if (t < INTRO) {
    intro(ctx, W, H, t, cast);
    return;
  }
  // I colpi forti fermano il tempo della scena per qualche fotogramma.
  let story = t - INTRO - MELEE;
  let frozen = false;
  for (const at of HOLDS) {
    if (story <= at) break;
    if (story < at + HOLD) {
      story = at;
      frozen = true;
      break;
    }
    story -= HOLD;
  }
  if (story < BRAWL) brawl(ctx, W, H, story, frozen, cast);
  else finale(ctx, W, H, story - BRAWL, cast);
}

/** Assegna i personaggi alle prime canzoni. Cambiando seme cambia anche chi vince. */
export function castFight(
  ranked: { title: string; position: number | null }[],
  seed: number,
  theme: Theme = "steampunk",
): FightCast {
  const roles = [...FIGHTERS].sort(
    (a, b) =>
      noise(seed + a.length * 3 + a.charCodeAt(a.length - 1)) - noise(seed + b.length * 3 + b.charCodeAt(b.length - 1)),
  );
  return {
    roles,
    songs: roles.map((_, i) => ranked[i]?.title ?? ""),
    winners: ranked.filter((s) => s.position === 1).map((s) => s.title),
    seed,
    theme,
  };
}
