"use client";

import Link from "next/link";
import { useState, useTransition, type CSSProperties } from "react";
import { rankingAction } from "@/app/actions";
import type { RankedSong } from "@/lib/store";
import { Gear } from "./gear";
import { Machine } from "./machine";
import { Nixie } from "./nixie";
import { SongLabel } from "./song-label";

/** Quanto lavora la macchina prima di mostrare il risultato. */
const SHOW_MS = 1800;

const animationsOff = () =>
  document.documentElement.hasAttribute("data-still") || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cambia la velocità delle ruote già in moto, senza farle saltare. */
function setGearSpeed(rate: number) {
  for (const animation of document.getAnimations()) {
    if ((animation as CSSAnimation).animationName === "turn") animation.updatePlaybackRate(rate);
  }
}

const voters = (n: number) => (n === 1 ? "1 voto" : `${n} voti`);

export function Ranking() {
  const [songs, setSongs] = useState<RankedSong[] | null>(null);
  const [run, setRun] = useState(0);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const generate = () =>
    start(async () => {
      const show = !animationsOff();
      if (show) setGearSpeed(9);
      try {
        const [result] = await Promise.all([
          rankingAction(),
          show && new Promise((resolve) => setTimeout(resolve, SHOW_MS)),
        ]);
        if (!result.ok) return setError(result.message);
        setError("");
        setSongs(result.data);
        setRun((n) => n + 1);
      } catch {
        setError("Il sito non risponde. Controlla la connessione e riprova.");
      } finally {
        setGearSpeed(1);
      }
    });

  const ranked = songs?.filter((s) => s.position !== null) ?? [];
  const unvoted = songs?.filter((s) => s.position === null) ?? [];
  const max = ranked[0]?.points ?? 1;

  return (
    <>
      <Machine running={pending} />
      <div className="head center">
        <h1>Cosa suoniamo adesso?</h1>
        <p>La classifica somma i punti dati da tutto il gruppo in questo momento.</p>
        <button type="button" className="primary big" onClick={generate} disabled={pending}>
          {pending ? "Sommo i voti…" : songs ? "Genera di nuovo" : "Genera classifica"}
        </button>
      </div>
      <p className="error" role="alert">
        {error}
      </p>

      <div aria-live="polite">
        {songs && ranked.length === 0 && (
          <p className="empty panel">
            Nessuno ha ancora votato. <Link href="/voti">Dai il primo voto</Link> e genera la classifica.
          </p>
        )}
        {ranked.length > 0 && (
          <ol className="ranking" key={run}>
            {ranked.map((s, i) => (
              <li
                key={s.id}
                className={s.position! <= 2 ? `top top-${s.position}` : undefined}
                // Le targhe scattano dall'ultima alla prima.
                style={
                  {
                    "--delay": `${Math.min(ranked.length - 1 - i, 9) * 0.13}s`,
                    "--share": s.points / max,
                  } as CSSProperties
                }
              >
                <span className="position">
                  {s.position! <= 2 && (
                    <Gear teeth={s.position === 1 ? 18 : 16} metal={s.position === 1 ? "copper" : "iron"} />
                  )}
                  <span className="sr">Posizione </span>
                  <b>{s.position}</b>
                </span>
                <SongLabel {...s} />
                <span className="points">
                  <Nixie value={s.points} />
                  <small>
                    {s.points === 1 ? "punto" : "punti"}, {voters(s.votes)}
                  </small>
                </span>
                <span className="level" aria-hidden>
                  <i />
                </span>
              </li>
            ))}
          </ol>
        )}
        {ranked.length > 0 && unvoted.length > 0 && (
          <section className="unvoted panel">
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
