import { expect, test } from "vitest";
import { THEMES, parseTheme } from "../lib/themes";

test("uno stile salvato valido viene ripreso", () => {
  for (const { id } of THEMES) expect(parseTheme(id)).toBe(id);
});

test("senza uno stile valido si parte da steampunk", () => {
  expect(parseTheme(undefined)).toBe("steampunk");
  expect(parseTheme('"><script>')).toBe("steampunk");
});
