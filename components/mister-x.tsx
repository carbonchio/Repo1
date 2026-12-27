"use client";

import { useState, useTransition } from "react";
import { misterXAction } from "@/app/actions";

export function MisterX({ votesAtRisk }: { votesAtRisk: number }) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const rechoose = () =>
    start(async () => {
      setNotice("");
      setError("");
      try {
        const result = await misterXAction();
        if (!result.ok) return setError(result.message);
        setNotice("Mister X ha cambiato canzoni e voti.");
      } catch {
        setError("Il sito non risponde. Controlla la connessione e riprova.");
      }
    });

  return (
    <section className="mister-x panel" aria-labelledby="mister-x">
      <h2 id="mister-x">Mister X</h2>
      <p>
        È il membro virtuale del gruppo. Propone 7 canzoni prog e metal e vota da solo, con un massimo di 10. I suoi
        voti sono segreti.
      </p>
      <button type="button" className="primary" onClick={rechoose} disabled={pending}>
        {pending ? "Mister X ci ripensa…" : "Rifai scelte e voti di Mister X"}
      </button>
      <p className="mister-x-note">
        Le sue canzoni vengono sostituite.
        {votesAtRisk > 0 &&
          (votesAtRisk === 1
            ? " Si perde il voto che il gruppo ha dato a quelle attuali."
            : ` Si perdono i ${votesAtRisk} voti che il gruppo ha dato a quelle attuali.`)}
      </p>
      <p className="error" role="alert">
        {error}
      </p>
      <p className="notice" role="status">
        {notice}
      </p>
    </section>
  );
}
