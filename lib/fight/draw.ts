/** Strumenti di disegno comuni: contorni a china, ombre nette da cartone animato, numeri casuali ripetibili. */

export type Ctx = CanvasRenderingContext2D;
export type Point = [number, number];

export const INK = "#1a0d0a";
const RAD = Math.PI / 180;

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** Avanzamento da 0 a 1 di `t` fra due istanti. */
export const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k ** 3;
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

/** Numero fra 0 e 1 che dipende solo dal seme: ogni fotogramma si può ridisegnare identico. */
export function noise(seed: number): number {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Punto a distanza `length` nella direzione `angle`: 0 è in basso, 90 davanti, 180 in alto. */
export const polar = ([x, y]: Point, angle: number, length: number): Point => [
  x + Math.sin(angle * RAD) * length,
  y + Math.cos(angle * RAD) * length,
];

/** Pennello che può ridurre tutto a una sagoma di un solo colore. */
export class Brush {
  constructor(
    readonly ctx: Ctx,
    readonly flat: string | null = null,
    readonly line = 5,
    readonly ink = INK,
  ) {}

  /** Riempie la forma con un colore, un'ombra netta sul lato opposto alla luce e il contorno. */
  cel(path: Path2D, color: string, shade?: string, dx = 7, dy = -7, line = this.line) {
    const { ctx, flat } = this;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (line) {
      ctx.strokeStyle = flat ?? this.ink;
      ctx.lineWidth = line;
      ctx.stroke(path);
    }
    ctx.fillStyle = flat ?? color;
    ctx.fill(path);
    if (shade && !flat) {
      ctx.save();
      ctx.clip(path);
      const rest = new Path2D();
      rest.rect(-2000, -2000, 4000, 4000);
      rest.addPath(path, new DOMMatrix().translate(dx, dy));
      ctx.fillStyle = shade;
      ctx.fill(rest, "evenodd");
      ctx.restore();
    }
  }

  stroke(path: Path2D | string, color: string, width: number) {
    const { ctx } = this;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = this.flat ?? color;
    ctx.lineWidth = width;
    ctx.stroke(typeof path === "string" ? new Path2D(path) : path);
  }

  fill(path: Path2D | string, color: string) {
    this.ctx.fillStyle = this.flat ?? color;
    this.ctx.fill(typeof path === "string" ? new Path2D(path) : path);
  }

  circle(x: number, y: number, r: number, color: string, shade?: string, line = this.line) {
    const p = new Path2D();
    p.arc(x, y, r, 0, 7);
    this.cel(p, color, shade, r * 0.25, -r * 0.25, line);
  }

  /** Segmento affusolato con le estremità tonde. */
  limb(a: Point, b: Point, wa: number, wb: number, color: string, shade?: string, line = this.line) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const p = new Path2D();
    p.arc(a[0], a[1], wa / 2, angle + Math.PI / 2, angle - Math.PI / 2);
    p.arc(b[0], b[1], wb / 2, angle - Math.PI / 2, angle + Math.PI / 2);
    p.closePath();
    this.cel(p, color, shade, wa * 0.24, -wa * 0.16, line);
  }

  /** Ciocche appuntite, unite sotto un solo contorno. Ogni ciocca è [x0, y0, punta x, punta y, x1, y1]. */
  locks(list: number[][], color: string, shade: string, wind: number, line = this.line) {
    const path = new Path2D();
    list.forEach(([x0, y0, tx, ty, x1, y1], i) => {
      const reach = Math.hypot(tx - (x0 + x1) / 2, ty - (y0 + y1) / 2);
      const sway = Math.sin(wind + i * 0.9) * reach * 0.09;
      const [px, py] = [tx + sway, ty + sway * 0.4];
      const p = new Path2D();
      p.moveTo(x0, y0);
      p.quadraticCurveTo(lerp(x0, px, 0.55) - (y0 - py) * 0.12, lerp(y0, py, 0.55) + (x0 - px) * 0.12, px, py);
      p.quadraticCurveTo(lerp(x1, px, 0.45) - (y1 - py) * 0.12, lerp(y1, py, 0.45) + (x1 - px) * 0.12, x1, y1);
      p.closePath();
      path.addPath(p);
    });
    const { ctx, flat } = this;
    ctx.lineJoin = "round";
    ctx.strokeStyle = flat ?? this.ink;
    ctx.lineWidth = line;
    ctx.stroke(path);
    ctx.fillStyle = flat ?? color;
    ctx.fill(path);
    if (flat) return;
    // Una lama d'ombra dentro ogni ciocca
    ctx.fillStyle = shade;
    list.forEach(([x0, y0, tx, ty, x1, y1], i) => {
      const reach = Math.hypot(tx - (x0 + x1) / 2, ty - (y0 + y1) / 2);
      const sway = Math.sin(wind + i * 0.9) * reach * 0.09;
      const [mx, my] = [lerp(x0, x1, 0.55), lerp(y0, y1, 0.55)];
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tx + sway, ty + sway * 0.4);
      ctx.quadraticCurveTo(lerp(x1, tx, 0.45), lerp(y1, ty, 0.45), x1, y1);
      ctx.closePath();
      ctx.fill();
    });
  }
}

export function gearShape(r: number, teeth: number): Path2D {
  const p = new Path2D();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    for (const [f, k] of [
      [0.8, -0.3],
      [1, -0.17],
      [1, 0.17],
      [0.8, 0.3],
    ]) {
      p.lineTo(Math.cos((i + k) * step) * r * f, Math.sin((i + k) * step) * r * f);
    }
  }
  p.closePath();
  p.moveTo(r * 0.35, 0);
  p.arc(0, 0, r * 0.35, 0, -Math.PI * 2, true);
  return p;
}

/** Sbuffo di fumo o di polvere. */
export function puff(ctx: Ctx, x: number, y: number, r: number, alpha: number, color = "#f3dcb4") {
  if (r <= 0 || alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
  ctx.globalAlpha = 1;
}
