import type pg from "pg";
import { UserError } from "./rules";

export type Suggestion = { videoId: string; title: string; artist: string; videoTitle: string; channel: string };

const CACHE_DAYS = 7;
const ENTITIES: Record<string, string> = { amp: "&", quot: '"', lt: "<", gt: ">", apos: "'", "#39": "'" };

const decode = (text: string) => text.replace(/&(amp|quot|lt|gt|apos|#39);/g, (_, name) => ENTITIES[name]);

/** Ricava titolo e autore dal nome di un video, per esempio "Queen – Bohemian Rhapsody (Official Video)". */
export function parseVideoTitle(videoTitle: string, channel: string): { title: string; artist: string } {
  const noise =
    /\s*[([][^()[\]]*\b(official|video|audio|lyrics?|testo|remaster(ed)?|visuali[sz]er|hd|hq|4k|videoclip|ufficiale)\b[^()[\]]*[)\]]/gi;
  const clean = videoTitle.replace(noise, "").replace(/\s+/g, " ").trim() || videoTitle.trim();
  const channelArtist = channel
    .replace(/\s+-\s+Topic$/, "")
    .replace(/VEVO$/, "")
    .trim();
  if (/\s-\sTopic$/.test(channel)) return { title: clean, artist: channelArtist };

  const parts = clean.match(/^(.+?)\s+[-–—|]\s+(.+)$/);
  if (!parts) return { title: clean, artist: channelArtist };
  const [, left, right] = parts;
  // Alcuni canali scrivono "Titolo - Artista": se la parte destra è il nome del canale, invertiamo.
  const same = (a: string, b: string) =>
    a.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === b.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return same(right, channelArtist) ? { title: left, artist: right } : { title: right, artist: left };
}

type SearchItem = { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } };

export async function searchYouTube(
  pool: pg.Pool,
  title: string,
  artist: string,
  fetcher: typeof fetch = fetch,
): Promise<Suggestion[]> {
  const query = `${artist} ${title}`.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 200);
  if (!query) throw new UserError("Scrivi il titolo, l'autore o entrambi.");

  const cached = await pool.query(
    "SELECT results FROM youtube_searches WHERE query = $1 AND fetched_at > now() - make_interval(days => $2)",
    [query, CACHE_DAYS],
  );
  if (cached.rowCount) return cached.rows[0].results;

  const key = process.env.YOUTUBE_API_KEY;
  if (!key)
    throw new UserError("La ricerca su YouTube non è ancora configurata. Puoi aggiungere la canzone senza video.");

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoCategoryId: "10", // Musica
    maxResults: "8",
    q: query,
  }).toString();

  let response: Response;
  try {
    response = await fetcher(url, { headers: { "X-Goog-Api-Key": key }, signal: AbortSignal.timeout(8000) });
  } catch (error) {
    console.error("YouTube non raggiungibile", error);
    throw new UserError("YouTube non risponde. Riprova tra poco o aggiungi la canzone senza video.");
  }
  if (!response.ok) {
    const body = await response.text();
    console.error("Errore YouTube", response.status, body.slice(0, 500));
    throw new UserError(
      response.status === 429 || /quotaExceeded|rateLimitExceeded/.test(body)
        ? "Le ricerche YouTube di oggi sono finite. Riprova domani o aggiungi la canzone senza video."
        : "La ricerca su YouTube non è riuscita. Riprova tra poco o aggiungi la canzone senza video.",
    );
  }

  const { items = [] } = (await response.json()) as { items?: SearchItem[] };
  const results = items.flatMap((item): Suggestion[] => {
    if (!item.id?.videoId || !item.snippet?.title) return [];
    const videoTitle = decode(item.snippet.title);
    const channel = decode(item.snippet.channelTitle ?? "");
    return [{ videoId: item.id.videoId, videoTitle, channel, ...parseVideoTitle(videoTitle, channel) }];
  });
  await pool.query(
    `INSERT INTO youtube_searches (query, results) VALUES ($1, $2)
     ON CONFLICT (query) DO UPDATE SET results = excluded.results, fetched_at = now()`,
    [query, JSON.stringify(results)],
  );
  return results;
}
