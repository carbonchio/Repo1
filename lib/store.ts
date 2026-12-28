import type pg from "pg";
import { transaction } from "./db";
import { MAX_SONGS_PER_USER, MAX_VOTE, UserError, rank } from "./rules";

export type Song = {
  id: number;
  title: string;
  artist: string;
  videoId: string | null;
  addedBy: string;
};
export type MySong = Song & { votes: number };
export type VotableSong = Song & { myVote: number | null };
export type RankedSong = Song & { points: number; votes: number; position: number | null };
export type NewSong = { title: string; artist: string; videoId: string | null };

const SONG = `s.id, s.title, s.artist, s.youtube_video_id AS "videoId", u.name AS "addedBy"`;

export async function upsertUser(pool: pg.Pool, email: string, name: string): Promise<number> {
  const { rows } = await pool.query(
    `INSERT INTO users (email, name) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET name = excluded.name RETURNING id`,
    [email.toLowerCase(), name],
  );
  return rows[0].id;
}

/** Mette in fila le operazioni dello stesso utente, così limiti e voti restano coerenti. */
async function lockUser(client: pg.PoolClient, userId: number) {
  const { rowCount } = await client.query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE", [userId]);
  if (!rowCount) throw new UserError("Il tuo accesso non è più valido. Esci e accedi di nuovo.");
}

export async function listMySongs(pool: pg.Pool, userId: number): Promise<MySong[]> {
  const { rows } = await pool.query(
    `SELECT ${SONG}, (SELECT count(*) FROM votes v WHERE v.song_id = s.id) AS votes
     FROM songs s JOIN users u ON u.id = s.added_by
     WHERE s.added_by = $1 ORDER BY s.created_at, s.id`,
    [userId],
  );
  return rows;
}

export async function addSong(pool: pg.Pool, userId: number, song: NewSong): Promise<void> {
  const title = song.title.trim();
  const artist = song.artist.trim();
  if (!title) throw new UserError("Scrivi il titolo della canzone.");
  if (title.length > 200 || artist.length > 200)
    throw new UserError("Titolo o autore troppo lungo: massimo 200 caratteri.");

  await transaction(pool, async (client) => {
    await lockUser(client, userId);
    const { rows } = await client.query("SELECT count(*) AS n FROM songs WHERE added_by = $1", [userId]);
    if (rows[0].n >= MAX_SONGS_PER_USER) {
      throw new UserError(`Hai già ${MAX_SONGS_PER_USER} canzoni. Togline una per aggiungere questa.`);
    }
    const inserted = await client.query(
      `INSERT INTO songs (added_by, title, artist, youtube_video_id) VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [userId, title, artist, song.videoId],
    );
    if (!inserted.rowCount) {
      const existing = await client.query(
        `SELECT s.added_by, u.name FROM songs s JOIN users u ON u.id = s.added_by
         WHERE s.youtube_video_id = $1 OR (lower(s.title) = lower($2) AND lower(s.artist) = lower($3)) LIMIT 1`,
        [song.videoId, title, artist],
      );
      const owner = existing.rows[0];
      throw new UserError(
        !owner || owner.added_by === userId
          ? "Questa canzone è già in elenco."
          : `Questa canzone è già in elenco: l'ha proposta ${owner.name}.`,
      );
    }
  });
}

export async function removeSong(pool: pg.Pool, userId: number, songId: number): Promise<void> {
  const { rowCount } = await pool.query("DELETE FROM songs WHERE id = $1 AND added_by = $2", [songId, userId]);
  if (!rowCount) throw new UserError("Questa canzone non è più nel tuo elenco.");
}

export async function listVotableSongs(pool: pg.Pool, userId: number): Promise<VotableSong[]> {
  const { rows } = await pool.query(
    `SELECT ${SONG}, v.value AS "myVote"
     FROM songs s JOIN users u ON u.id = s.added_by
     LEFT JOIN votes v ON v.song_id = s.id AND v.user_id = $1
     ORDER BY lower(s.title), s.id`,
    [userId],
  );
  return rows;
}

/**
 * Assegna un voto. Se il valore è già su un'altra canzone dello stesso utente le due si scambiano il voto:
 * l'altra prende quello che questa aveva prima, oppure resta senza. Con `null` il voto si toglie.
 */
export async function setVote(pool: pg.Pool, userId: number, songId: number, value: number | null): Promise<void> {
  if (value !== null && (!Number.isInteger(value) || value < 1 || value > MAX_VOTE)) {
    throw new UserError(`Il voto va da 1 a ${MAX_VOTE}.`);
  }
  await transaction(pool, async (client) => {
    await lockUser(client, userId);
    const song = await client.query("SELECT 1 FROM songs WHERE id = $1 FOR SHARE", [songId]);
    if (!song.rowCount) throw new UserError("Questa canzone è stata tolta dall'elenco.");

    const { rows: removed } = await client.query(
      "DELETE FROM votes WHERE user_id = $1 AND (song_id = $2 OR value = $3) RETURNING song_id, value",
      [userId, songId, value],
    );
    if (value === null) return;
    const previous = removed.find((v) => v.song_id === songId);
    const other = removed.find((v) => v.song_id !== songId);
    const insert = "INSERT INTO votes (user_id, song_id, value) VALUES ($1, $2, $3)";
    await client.query(insert, [userId, songId, value]);
    if (other && previous) await client.query(insert, [userId, other.song_id, previous.value]);
  });
}

export async function getRanking(pool: pg.Pool): Promise<RankedSong[]> {
  const { rows } = await pool.query(
    `SELECT ${SONG}, coalesce(sum(v.value), 0)::int AS points, count(v.value)::int AS votes
     FROM songs s JOIN users u ON u.id = s.added_by
     LEFT JOIN votes v ON v.song_id = s.id
     GROUP BY s.id, u.name ORDER BY lower(s.title), s.id`,
  );
  return rank(rows);
}

const MISTER_X = "mister-x@virtuale.invalid";
export type MisterXChoices = { votes: (Song & { value: number })[]; votesAtRisk: number };

/** I voti di Mister X sono gli unici che tutti possono vedere, senza cambiarli: le canzoni che ha votato, dalla preferita in giù, e quanti voti del gruppo si perdono se cambia le sue. */
export async function getMisterX(pool: pg.Pool): Promise<MisterXChoices | null> {
  const { rows: found } = await pool.query("SELECT id FROM users WHERE email = $1", [MISTER_X]);
  if (!found.length) return null;
  const me = found[0].id;
  const { rows: votes } = await pool.query(
    `SELECT ${SONG}, v.value
     FROM votes v JOIN songs s ON s.id = v.song_id JOIN users u ON u.id = s.added_by
     WHERE v.user_id = $1 ORDER BY v.value DESC`,
    [me],
  );
  const { rows: risk } = await pool.query(
    `SELECT count(*)::int AS n FROM votes v JOIN songs s ON s.id = v.song_id
     WHERE s.added_by = $1 AND v.user_id <> $1`,
    [me],
  );
  return { votes, votesAtRisk: risk[0].n };
}

/** Mister X cambia le sue canzoni e rifà tutti i suoi voti. Il lavoro è in db/migrations/002_mister_x.sql. */
export async function rechooseMisterX(pool: pg.Pool): Promise<void> {
  await pool.query("SELECT mister_x_choose()");
}

export type RepertoireSong = { genre: string; title: string; artist: string };

/** Le canzoni fra cui Mister X può scegliere, per genere e autore. */
export async function listRepertoire(pool: pg.Pool): Promise<RepertoireSong[]> {
  const { rows } = await pool.query(
    "SELECT genre, title, artist FROM mister_x_repertoire ORDER BY genre, lower(artist), lower(title)",
  );
  return rows;
}

/** Cambia il repertorio di Mister X, senza toccare le canzoni che ha già proposto. Vedi db/migrations/003. */
export async function renewRepertoire(pool: pg.Pool): Promise<void> {
  await pool.query("SELECT mister_x_new_repertoire()");
}
