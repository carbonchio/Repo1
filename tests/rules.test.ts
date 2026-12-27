import { expect, test } from "vitest";
import { parseBandEmails } from "../lib/rules";
import { parseVideoTitle } from "../lib/youtube";

test("elenco delle email del gruppo", () => {
  expect([...parseBandEmails(" Anna@Example.com, luca@example.com\n")]).toEqual(["anna@example.com", "luca@example.com"]);
  expect(parseBandEmails(undefined).size).toBe(0);
});

test.each([
  ["Queen – Bohemian Rhapsody (Official Video Remastered)", "Queen Official", "Bohemian Rhapsody", "Queen"],
  ["Azzurro", "Adriano Celentano - Topic", "Azzurro", "Adriano Celentano"],
  ["Zombie - The Cranberries", "TheCranberriesVEVO", "Zombie", "The Cranberries"],
  ["Vasco Rossi - Albachiara (Live)", "Vasco Rossi", "Albachiara (Live)", "Vasco Rossi"],
  ["Certe notti", "Ligabue", "Certe notti", "Ligabue"],
])("%s", (video, channel, title, artist) => {
  expect(parseVideoTitle(video, channel)).toEqual({ title, artist });
});
