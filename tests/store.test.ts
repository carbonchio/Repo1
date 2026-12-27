import pg from "pg";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { migrate } from "../scripts/migrate.mjs";
import "../lib/db";
import { addSong, getRanking, listMySongs, listVotableSongs, removeSong, setVote, upsertUser } from "../lib/store";
import { searchYouTube } from "../lib/youtube";

// Le prove svuotano le tabelle: usano solo TEST_DATABASE_URL, mai il database del sito.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Imposta TEST_DATABASE_URL su un database Postgres vuoto, usato solo per le prove.");

const pool = new pg.Pool({ connectionString: url });
let anna: number;
let luca: number;

const song = (title: string, videoId: string | null = null) => ({ title, artist: "Prova", videoId });
const votesOf = async (user: number) =>
  Object.fromEntries((await listVotableSongs(pool, user)).map((s) => [s.title, s.myVote]));
const idOf = async (title: string) => (await listVotableSongs(pool, anna)).find((s) => s.title === title)!.id;

beforeAll(async () => {
  await migrate(url);
});
beforeEach(async () => {
  await pool.query("TRUNCATE users, songs, votes, youtube_searches RESTART IDENTITY CASCADE");
  anna = await upsertUser(pool, "Anna@example.com", "Anna");
  luca = await upsertUser(pool, "luca@example.com", "Luca");
});
afterAll(() => pool.end());

test("lo stesso account non crea due utenti e le migrazioni si possono rilanciare", async () => {
  expect(await upsertUser(pool, "anna@example.com", "Anna B.")).toBe(anna);
  expect(await migrate(url)).toEqual([]);
});

test("massimo 10 canzoni a testa, anche con richieste contemporanee", async () => {
  const results = await Promise.allSettled(Array.from({ length: 14 }, (_, i) => addSong(pool, anna, song(`Brano ${i}`))));
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(10);
  expect(await listMySongs(pool, anna)).toHaveLength(10);
  await addSong(pool, luca, song("Di Luca"));
});

test("niente doppioni, per video o per titolo e autore", async () => {
  await addSong(pool, anna, song("Uno", "aaaaaaaaaaa"));
  await expect(addSong(pool, luca, song("Altro titolo", "aaaaaaaaaaa"))).rejects.toThrow("l'ha proposta Anna");
  await expect(addSong(pool, luca, song("UNO", "bbbbbbbbbbb"))).rejects.toThrow("l'ha proposta Anna");
  await expect(addSong(pool, anna, song("  "))).rejects.toThrow("Scrivi il titolo");
});

test("si tolgono solo le proprie canzoni, insieme ai loro voti", async () => {
  await addSong(pool, anna, song("Uno"));
  const id = await idOf("Uno");
  await setVote(pool, luca, id, 30);
  await expect(removeSong(pool, luca, id)).rejects.toThrow();
  await removeSong(pool, anna, id);
  expect((await pool.query("SELECT 1 FROM votes")).rowCount).toBe(0);
});

test("i voti vanno da 1 a 30", async () => {
  await addSong(pool, anna, song("Uno"));
  const id = await idOf("Uno");
  for (const bad of [0, 31, 1.5, NaN, "7" as unknown as number]) {
    await expect(setVote(pool, anna, id, bad)).rejects.toThrow("da 1 a 30");
  }
  await setVote(pool, anna, id, 1);
  await setVote(pool, anna, id, 30);
  expect(await votesOf(anna)).toEqual({ Uno: 30 });
  await expect(setVote(pool, anna, 9999, 3)).rejects.toThrow("tolta");
});

test("un valore già usato si scambia e non si ripete mai", async () => {
  await addSong(pool, anna, song("Uno"));
  await addSong(pool, anna, song("Due"));
  const [uno, due] = [await idOf("Uno"), await idOf("Due")];
  await setVote(pool, anna, uno, 30);
  await setVote(pool, luca, uno, 30); // utenti diversi possono usare lo stesso valore
  await setVote(pool, anna, due, 30);
  expect(await votesOf(anna)).toEqual({ Uno: null, Due: 30 });
  await setVote(pool, anna, uno, 12);
  await setVote(pool, anna, uno, 30);
  expect(await votesOf(anna)).toEqual({ Uno: 30, Due: 12 });
  await setVote(pool, anna, uno, null);
  expect(await votesOf(anna)).toEqual({ Uno: null, Due: 12 });
  expect(await votesOf(luca)).toEqual({ Uno: 30, Due: null });
  await expect(pool.query("INSERT INTO votes (user_id, song_id, value) VALUES ($1, $2, 12)", [anna, uno])).rejects.toThrow();
});

test("voti contemporanei dello stesso utente restano coerenti", async () => {
  await addSong(pool, anna, song("Uno"));
  await addSong(pool, anna, song("Due"));
  const ids = [await idOf("Uno"), await idOf("Due")];
  await Promise.all(Array.from({ length: 20 }, (_, i) => setVote(pool, anna, ids[i % 2], 1 + (i % 3))));
  const values = Object.values(await votesOf(anna)).filter((v) => v !== null);
  expect(new Set(values).size).toBe(values.length);
});

test("la classifica somma i voti e gestisce i pari merito", async () => {
  for (const t of ["A", "B", "C", "D"]) await addSong(pool, anna, song(t));
  const [a, b, c] = [await idOf("A"), await idOf("B"), await idOf("C")];
  await setVote(pool, anna, a, 10);
  await setVote(pool, luca, a, 20);
  await setVote(pool, anna, b, 30);
  await setVote(pool, luca, c, 5);
  const ranking = await getRanking(pool);
  expect(ranking.map((s) => [s.title, s.points, s.votes, s.position])).toEqual([
    ["A", 30, 2, 1],
    ["B", 30, 1, 1],
    ["C", 5, 1, 3],
    ["D", 0, 0, null],
  ]);
});

test("una ricerca YouTube ripetuta non consuma un'altra richiesta", async () => {
  process.env.YOUTUBE_API_KEY = "chiave-di-prova";
  let calls = 0;
  const fake = (async () => {
    calls++;
    return Response.json({
      items: [
        { id: { videoId: "fJ9rUzIMcZQ" }, snippet: { title: "Queen &amp; Co – Test (Official Video)", channelTitle: "Queen Official" } },
        { id: {}, snippet: { title: "senza video" } },
      ],
    });
  }) as typeof fetch;
  const first = await searchYouTube(pool, "Test", "Queen", fake);
  expect(first).toHaveLength(1);
  expect(first[0]).toMatchObject({ title: "Test", artist: "Queen & Co", videoId: "fJ9rUzIMcZQ" });
  expect(await searchYouTube(pool, " test ", "QUEEN", fake)).toEqual(first);
  expect(calls).toBe(1);

  const quota = (async () => Response.json({ error: { errors: [{ reason: "quotaExceeded" }] } }, { status: 403 })) as typeof fetch;
  await expect(searchYouTube(pool, "altra", "", quota)).rejects.toThrow("di oggi sono finite");
});
