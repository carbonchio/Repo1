export const MAX_SONGS_PER_USER = 10;
export const MAX_VOTE = 30;

/** Errore da mostrare così com'è a chi usa il sito. */
export class UserError extends Error {}

export function parseBandEmails(list: string | undefined): Set<string> {
  return new Set(
    (list ?? "")
      .split(/[,;\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export type Totals = { id: number; points: number };

/**
 * Ordina per punti. A parità di punti la posizione è la stessa e la successiva salta (1, 1, 3).
 * Le canzoni senza voti restano in coda, senza posizione.
 */
export function rank<T extends Totals>(songs: T[]): (T & { position: number | null })[] {
  const sorted = [...songs].sort((a, b) => b.points - a.points);
  let position = 0;
  return sorted.map((song, i) => {
    if (song.points === 0) return { ...song, position: null };
    if (i === 0 || song.points !== sorted[i - 1].points) position = i + 1;
    return { ...song, position };
  });
}
