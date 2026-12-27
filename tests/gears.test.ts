import { expect, test } from "vitest";
import { placeGears } from "../lib/gears";

test("le ruote collegate si toccano e si incastrano dente contro vuoto", () => {
  const [a, b, c] = placeGears(
    [
      { teeth: 24, metal: "brass" },
      { teeth: 12, metal: "copper", from: 0, angle: -35 },
      { teeth: 18, metal: "iron", from: 1, angle: 40 },
    ],
    8,
    100,
    100,
  );
  for (const [p, q] of [
    [a, b],
    [b, c],
  ]) {
    expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeCloseTo(p.radius + q.radius);
    expect(p.reverse).toBe(!q.reverse);
    const theta = Math.atan2(q.y - p.y, q.x - p.x);
    const turn = ((theta - p.phase) * p.teeth + (theta + Math.PI - q.phase) * q.teeth) / (2 * Math.PI);
    expect((((turn - 0.5) % 1) + 1.5) % 1).toBeCloseTo(0.5); // sfasate di mezzo dente
  }
});
