"use client";

import { useState, useTransition } from "react";
import { misterXAction, repertoireAction, type Result } from "@/app/actions";
import type { MisterXChoices, RepertoireSong } from "@/lib/store";
import { Nixie } from "./nixie";
import { SongLabel } from "./song-label";

const GENRES: Record<string, string> = {
  metal: "Metal",
  "power metal": "Power metal",
  "prog metal": "Progressive metal",
  "prog rock": "Progressive rock",
};

export function MisterX({ votes, votesAtRisk, repertoire }: MisterXChoices & { repertoire: RepertoireSong[] }) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState<"choices" | "repertoire" | null>(null);
  const [pending, start] = useTransition();
  const genres = [...new Set(repertoire.map((song) => song.genre))];

  const run = (what: "choices" | "repertoire", action: () => Promise<Result>, done: string) =>
    start(async () => {
      setWorking(what);
      setNotice("");
      setError("");
      try {
        const result = await action();
        if (!result.ok) return setError(result.message);
        setNotice(done);
      } catch {
        setError("Il sito non risponde. Controlla la connessione e riprova.");
      }
    });

  return (
    <section className="mister-x panel" aria-labelledby="mister-x">
      <h2 id="mister-x">I voti di Mister X</h2>
      <p>
        È il membro virtuale del gruppo. Propone 7 canzoni prog e metal e dà da 10 in giù alle 10 che preferisce fra
        tutte.
      </p>
      <ol>
        {votes.map((song) => (
          <li key={song.id}>
            <Nixie value={song.value} />
            <div>
              <SongLabel {...song} />
              <span className="by">Proposta da {song.addedBy}</span>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="primary"
        disabled={pending}
        onClick={() => run("choices", misterXAction, "Mister X ha cambiato canzoni e voti.")}
      >
        {pending && working === "choices" ? "Mister X ci ripensa…" : "Rifai scelte e voti di Mister X"}
      </button>
      <p className="mister-x-note">
        Le sue canzoni vengono sostituite.
        {votesAtRisk > 0 &&
          (votesAtRisk === 1
            ? " Si perde il voto che il gruppo ha dato a quelle attuali."
            : ` Si perdono i ${votesAtRisk} voti che il gruppo ha dato a quelle attuali.`)}
      </p>
      <details className="repertoire">
        <summary>Le {repertoire.length} canzoni fra cui può scegliere</summary>
        <p>Le canzoni che ha già proposto e i voti restano, anche se rigeneri l’elenco.</p>
        <button
          type="button"
          disabled={pending}
          onClick={() => run("repertoire", repertoireAction, "Mister X ha un nuovo elenco di canzoni.")}
        >
          {pending && working === "repertoire" ? "Preparo l’elenco…" : "Rigenera l’elenco"}
        </button>
        {genres.map((genre) => (
          <section key={genre}>
            <h3>{GENRES[genre] ?? genre}</h3>
            <ul>
              {repertoire
                .filter((song) => song.genre === genre)
                .map((song) => (
                  <li key={`${song.title}|${song.artist}`}>
                    <strong>{song.title}</strong>, {song.artist}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </details>
      <p className="error" role="alert">
        {error}
      </p>
      <p className="notice" role="status">
        {notice}
      </p>
    </section>
  );
}
