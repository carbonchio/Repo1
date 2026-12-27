import { expect, test } from "vitest";
import { castFight } from "../lib/fight/show";

const songs = (...positions: number[]) => positions.map((position, i) => ({ title: `Brano ${i + 1}`, position }));

test("vince sempre la prima canzone, con un personaggio che cambia", () => {
  const champions = new Set<string>();
  for (let seed = 0; seed < 200; seed++) {
    const cast = castFight(songs(1, 2, 3, 4, 5, 6), seed);
    expect(cast.winners).toEqual(["Brano 1"]);
    expect(cast.songs).toEqual(["Brano 1", "Brano 2", "Brano 3", "Brano 4", "Brano 5"]);
    expect(new Set(cast.roles).size).toBe(5);
    champions.add(cast.roles[0]);
  }
  expect(champions.size).toBe(5);
});

test("pari merito e classifiche corte", () => {
  expect(castFight(songs(1, 1, 3), 1).winners).toEqual(["Brano 1", "Brano 2"]);
  expect(castFight(songs(1), 1).songs).toEqual(["Brano 1", "", "", "", ""]);
});
