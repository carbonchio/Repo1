import { readFile } from "node:fs/promises";
import pg from "pg";
import { afterAll, beforeEach, expect, test } from "vitest";
import "../lib/db";
import {
  addSong,
  getMisterX,
  getRanking,
  listRepertoire,
  listVotableSongs,
  rechooseMisterX,
  removeSong,
  renewRepertoire,
  setVote,
  upsertUser,
} from "../lib/store";

// Uno schema a parte: le altre prove svuotano le tabelle mentre queste lavorano.
const schema = "prova_mister_x";
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${schema}` });
const sql = (file: string) => readFile(new URL(`../db/migrations/${file}`, import.meta.url), "utf8");
let anna: number;

beforeEach(async () => {
  await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE; CREATE SCHEMA ${schema}`);
  await pool.query(await sql("001_init.sql"));
  anna = await upsertUser(pool, "anna@example.com", "Anna");
  await addSong(pool, anna, { title: "Enter Sandman", artist: "METALLICA", videoId: null });
  await pool.query(await sql("002_mister_x.sql"));
  await pool.query(await sql("003_mister_x_archive.sql"));
});
afterAll(async () => {
  await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  await pool.end();
});

const misterX = async () => Number((await pool.query("SELECT id FROM users WHERE name = 'Mister X'")).rows[0].id);
const votes = async () =>
  (await listVotableSongs(pool, await misterX())).filter((s) => s.myVote !== null).map((s) => s.myVote!);

test("propone le sue canzoni e vota subito quelle di tutti", async () => {
  const songs = await listVotableSongs(pool, await misterX());
  expect(songs).toHaveLength(8);
  expect(songs.filter((s) => s.title === "Enter Sandman").map((s) => s.addedBy)).toEqual(["Anna"]);
  expect((await votes()).sort((a, b) => b - a)).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
});

test("oltre i 10 brani dà solo i voti da 1 a 10, uno per brano", async () => {
  await Promise.all(
    Array.from({ length: 8 }, (_, i) => addSong(pool, anna, { title: `Brano ${i}`, artist: "Prova", videoId: null })),
  );
  expect((await votes()).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test("rivota quando un brano viene tolto e non tocca i voti degli altri", async () => {
  const [mine] = (await listVotableSongs(pool, anna)).filter((s) => s.addedBy === "Anna");
  const other = (await listVotableSongs(pool, anna)).find((s) => s.addedBy === "Mister X")!;
  await setVote(pool, anna, other.id, 30);
  await removeSong(pool, anna, mine.id);
  expect((await votes()).sort((a, b) => b - a)).toEqual([10, 9, 8, 7, 6, 5, 4]);
  expect((await listVotableSongs(pool, anna)).find((s) => s.id === other.id)!.myVote).toBe(30);
  expect((await getRanking(pool)).find((s) => s.id === other.id)!.votes).toBe(2);
});

test("con un click cambia tutte le sue canzoni e rifà i voti, anche più volte insieme", async () => {
  const his = async () =>
    (await listVotableSongs(pool, anna)).filter((s) => s.addedBy === "Mister X").map((s) => s.title);
  const before = await his();
  const [first] = (await listVotableSongs(pool, anna)).filter((s) => s.addedBy === "Mister X");
  await setVote(pool, anna, first.id, 12);
  expect((await getMisterX(pool))!.votesAtRisk).toBe(1);

  await rechooseMisterX(pool);
  const after = await his();
  expect(after).toHaveLength(7);
  expect(after.filter((title) => before.includes(title))).toEqual([]);

  await Promise.all([rechooseMisterX(pool), rechooseMisterX(pool), rechooseMisterX(pool)]);
  expect(await his()).toHaveLength(7);
  const { votes: given, votesAtRisk } = (await getMisterX(pool))!;
  expect(given.map((s) => s.value)).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
  expect(votesAtRisk).toBe(0);
  expect((await listVotableSongs(pool, anna)).some((s) => s.addedBy === "Anna")).toBe(true);
});

test("il repertorio si rigenera senza toccare canzoni proposte e voti", async () => {
  const key = (s: { title: string; artist: string }) => `${s.title}|${s.artist}`.toLowerCase();
  const { rows: archive } = await pool.query("SELECT title, artist FROM mister_x_archive");
  expect(new Set(archive.map(key)).size).toBe(archive.length);

  const proposed = await listVotableSongs(pool, await misterX());
  await renewRepertoire(pool);
  const first = await listRepertoire(pool);
  await renewRepertoire(pool);
  const second = await listRepertoire(pool);
  expect(first).toHaveLength(220);
  expect(second).toHaveLength(220);
  const old = new Set(first.map(key));
  expect(second.filter((song) => old.has(key(song)))).toEqual([]);
  expect(await listVotableSongs(pool, await misterX())).toEqual(proposed);

  // Le prossime scelte vengono dal nuovo elenco.
  await rechooseMisterX(pool);
  const his = (await listVotableSongs(pool, anna)).filter((s) => s.addedBy === "Mister X");
  expect(his).toHaveLength(7);
  const current = new Set(second.map(key));
  expect(his.every((song) => current.has(key(song)))).toBe(true);
});
