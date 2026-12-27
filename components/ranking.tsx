"use client";

import Link from "next/link";
import { useState, useTransition, type CSSProperties } from "react";
import { rankingAction } from "@/app/actions";
import type { RankedSong } from "@/lib/store";
import { SongLabel } from "./song-label";

const voters = (n: number) => (n === 1 ? "1 voto" : `${n} voti`);

export function Ranking() {
  const [songs, setSongs] = useState<RankedSong[] | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const generate = () =>
    start(async () => {
      try {
        const result = await rankingAction();
        if (!result.ok) return setError(result.message);
        setError("");
        setSongs(result.data);
      } catch {
        setError("Il sito non risponde. Controlla la connessione e riprova.");
      }
    });

  const ranked = songs?.filter((s) => s.position !== null) ?? [];
  const unvoted = songs?.filter((s) => s.position === null) ?? [];
  const max = ranked[0]?.points ?? 1;

  return (
    <>
      <div className="head">
        <h1>Cosa suoniamo adesso?</h1>
        <p>La classifica somma i punti dati da tutto il gruppo in questo momento.</p>
        <button type="button" className="primary" onClick={generate} disabled={pending}>
          {pending ? "Sommo i voti…" : songs ? "Genera di nuovo" : "Genera classifica"}
        </button>
      </div>
      <p className="error" role="alert">{error}</p>

      <div aria-live="polite">
        {songs && ranked.length === 0 && (
          <p className="empty">
            Nessuno ha ancora votato. <Link href="/voti">Dai il primo voto</Link> e genera la classifica.
          </p>
        )}
        {ranked.length > 0 && (
          <ol className="ranking">
            {ranked.map((s) => (
              <li key={s.id} className={s.position! <= 2 ? `top top-${s.position}` : undefined}>
                <span className="position">
                  <span className="sr">Posizione </span>
                  {s.position}
                </span>
                <SongLabel {...s} />
                <span className="points">
                  <strong>{s.points}</strong> {s.points === 1 ? "punto" : "punti"}
                  <small>{voters(s.votes)}</small>
                </span>
                <span className="level" aria-hidden style={{ "--level": s.points / max } as CSSProperties} />
              </li>
            ))}
          </ol>
        )}
        {ranked.length > 0 && unvoted.length > 0 && (
          <section className="unvoted">
            <h2>Ancora senza voti</h2>
            <ul>
              {unvoted.map((s) => (
                <li key={s.id}>
                  {s.title}
                  {s.artist && `, ${s.artist}`}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
