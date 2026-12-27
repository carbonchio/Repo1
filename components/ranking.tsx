"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type CSSProperties } from "react";
import { rankingAction } from "@/app/actions";
import type { RankedSong } from "@/lib/store";
import { castFight, type FightCast } from "@/lib/fight/show";
import { Fight } from "./fight";
import { Gear } from "./gear";
import { Machine } from "./machine";
import { Nixie } from "./nixie";
import { SongLabel } from "./song-label";

/** Quanto lavora la macchina prima del combattimento. */
const SHOW_MS = 900;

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
  const [fight, setFight] = useState<{ cast: FightCast; songs: RankedSong[] } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [run, setRun] = useState(0);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function reveal(result: RankedSong[]) {
    setFight(null);
    setSongs(result);
    setRun((n) => n + 1);
    // Il pulsante era spento quando si è aperto il combattimento: il browser non può ridargli il fuoco da solo.
    button.current?.focus({ preventScroll: true });
  }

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
        const voted = result.data.filter((song) => song.position !== null);
        if (show && voted.length > 0) {
          await document.fonts.load("40px Sancreek");
          setFight({ cast: castFight(voted, Math.random() * 1000), songs: result.data });
        } else reveal(result.data);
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
      {fight && <Fight cast={fight.cast} onEnd={() => reveal(fight.songs)} />}
      <Machine running={pending} />
      <div className="head center">
        <h1>Cosa suoniamo adesso?</h1>
        <p>La classifica somma i punti dati da tutto il gruppo in questo momento.</p>
        <button ref={button} type="button" className="primary big" onClick={generate} disabled={pending}>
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
