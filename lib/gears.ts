/** Geometria degli ingranaggi: denti dello stesso modulo, così le ruote vicine si incastrano davvero. */

export type Metal = "brass" | "copper" | "iron";
export type GearSpec = {
  teeth: number;
  metal: Metal;
  /** Ruota da cui prende il moto (indice nell'elenco) e direzione, in gradi, in cui si trova. */
  from?: number;
  angle?: number;
};
export type PlacedGear = GearSpec & { x: number; y: number; radius: number; phase: number; reverse: boolean };

const TAU = Math.PI * 2;
const n2 = (v: number) => Number(v.toFixed(2));

export const outerRadius = (teeth: number, module: number) => (module * teeth) / 2 + module * 0.9;

/** Sistema le ruote una dopo l'altra partendo dalla prima, centrata in (x, y). */
export function placeGears(specs: GearSpec[], module: number, x: number, y: number): PlacedGear[] {
  const placed: PlacedGear[] = [];
  for (const spec of specs) {
    const radius = (module * spec.teeth) / 2;
    const parent = spec.from === undefined ? undefined : placed[spec.from];
    if (!parent) {
      placed.push({ ...spec, x, y, radius, phase: 0, reverse: false });
      continue;
    }
    const theta = ((spec.angle ?? 0) * TAU) / 360;
    const distance = parent.radius + radius;
    // Dove la ruota madre ha un dente, questa deve avere un vuoto.
    const toothOffset = ((theta - parent.phase) * parent.teeth) / TAU;
    const phase = theta + Math.PI - (TAU / spec.teeth) * (0.5 - toothOffset);
    placed.push({
      ...spec,
      x: parent.x + Math.cos(theta) * distance,
      y: parent.y + Math.sin(theta) * distance,
      radius,
      phase: phase % TAU,
      reverse: !parent.reverse,
    });
  }
  return placed;
}

const at = (r: number, a: number) => `${n2(r * Math.cos(a))} ${n2(r * Math.sin(a))}`;
const circle = (cx: number, cy: number, r: number) =>
  `M${n2(cx + r)} ${n2(cy)}A${n2(r)} ${n2(r)} 0 1 0 ${n2(cx - r)} ${n2(cy)}A${n2(r)} ${n2(r)} 0 1 0 ${n2(cx + r)} ${n2(cy)}Z`;

/** Profilo della ruota, con razze o fori di alleggerimento (da riempire con fill-rule evenodd). */
export function gearPath(teeth: number, module: number): string {
  const pitch = (module * teeth) / 2;
  const [root, tip] = [pitch - module * 1.1, pitch + module * 0.9];
  const step = TAU / teeth;
  let path = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    path +=
      `${i ? "L" : "M"}${at(root, a - step * 0.31)}L${at(pitch, a - step * 0.235)}L${at(tip, a - step * 0.13)}` +
      `L${at(tip, a + step * 0.13)}L${at(pitch, a + step * 0.235)}L${at(root, a + step * 0.31)}`;
  }
  path += "Z";

  const rim = root - Math.max(module * 1.1, pitch * 0.12);
  const hub = pitch * 0.3;
  if (teeth < 14) {
    const r = (rim - hub) * 0.36;
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      path += circle(((rim + hub) / 2) * Math.cos(a), ((rim + hub) / 2) * Math.sin(a), r);
    }
  } else {
    const spokes = teeth > 28 ? 8 : 6;
    const half = pitch * 0.055;
    for (let i = 0; i < spokes; i++) {
      const [a, b] = [(i * TAU) / spokes, ((i + 1) * TAU) / spokes];
      const [ro, ri] = [half / rim, half / hub];
      path +=
        `M${at(rim, a + ro)}A${n2(rim)} ${n2(rim)} 0 0 1 ${at(rim, b - ro)}` +
        `L${at(hub, b - ri)}A${n2(hub)} ${n2(hub)} 0 0 0 ${at(hub, a + ri)}Z`;
    }
  }
  return path + circle(0, 0, pitch * 0.07);
}
