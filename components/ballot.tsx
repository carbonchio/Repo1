"use client";

import { useEffect, useState, useTransition } from "react";
import { voteAction } from "@/app/actions";
import { MAX_VOTE } from "@/lib/rules";
import type { VotableSong } from "@/lib/store";
import { Nixie } from "./nixie";
import { SongLabel } from "./song-label";

const VALUES = Array.from({ length: MAX_VOTE }, (_, i) => i + 1);

export function Ballot({ songs }: { songs: VotableSong[] }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const holder = new Map(songs.flatMap((s) => (s.myVote ? [[s.myVote, s] as const] : [])));
  const votable = Math.min(songs.length, MAX_VOTE);

  function vote(song: VotableSong, value: number | null) {
    const other = value === null ? undefined : holder.get(value);
    start(async () => {
      setNotice("");
      setError("");
      try {
        const result = await voteAction(song.id, value);
        if (!result.ok) return setError(result.message);
      } catch {
        return setError("Il voto non è stato salvato. Controlla la connessione e riprova.");
      }
      setOpenId(null);
      document.getElementById(`voto-${song.id}`)?.focus();
      if (value === null) setNotice(`Voto tolto a ${song.title}.`);
      else if (other && other.id !== song.id) {
        setNotice(
          `${value} a ${song.title}. ${other.title} ${song.myVote ? `passa a ${song.myVote}` : "resta senza voto"}.`,
        );
      } else setNotice(`${value} a ${song.title}.`);
    });
  }

  return (
    <>
      <p className="tally">
        Hai votato <strong>{holder.size}</strong> canzoni su {votable}.
        {songs.length > MAX_VOTE && ` In elenco ce ne sono ${songs.length}: vota le ${MAX_VOTE} che preferisci.`}
      </p>
      <ul className="ballot panel">
        {songs.map((song) => {
          const open = openId === song.id;
          return (
            <li key={song.id} className={open ? "open" : undefined}>
              <div className="ballot-row">
                <div>
                  <SongLabel {...song} />
                  <span className="by">Proposta da {song.addedBy}</span>
                </div>
                <button
                  type="button"
                  id={`voto-${song.id}`}
                  className={song.myVote ? "vote set" : "vote"}
                  aria-expanded={open}
                  onClick={() => {
                    // Il messaggio precedente coprirebbe i voti da scegliere.
                    setNotice("");
                    setError("");
                    setOpenId(open ? null : song.id);
                  }}
                >
                  {song.myVote ? (
                    <>
                      <small>Il tuo voto</small>
                      <Nixie value={song.myVote} />
                    </>
                  ) : (
                    "Vota"
                  )}
                  <span className="sr">{song.myVote ? `, cambia il voto a ${song.title}` : ` ${song.title}`}</span>
                </button>
              </div>
              {open && (
                <div className="picker">
                  <div className="values" role="group" aria-label={`Voto per ${song.title}`}>
                    {VALUES.map((value) => {
                      const owner = holder.get(value);
                      const mine = owner?.id === song.id;
                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={pending}
                          className={mine ? "mine" : owner ? "taken" : undefined}
                          aria-pressed={mine}
                          aria-label={owner && !mine ? `${value}, ora a ${owner.title}` : `${value}`}
                          title={owner && !mine ? `Ora a ${owner.title}` : undefined}
                          onClick={() => (mine ? setOpenId(null) : vote(song, value))}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                  <div className="picker-foot">
                    {holder.size > (song.myVote ? 1 : 0) && (
                      <span>
                        I voti con il puntino sono già su altre canzoni. Se ne scegli uno, le due canzoni si scambiano
                        il voto.
                      </span>
                    )}
                    {song.myVote && (
                      <button type="button" className="quiet" disabled={pending} onClick={() => vote(song, null)}>
                        Togli il voto
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className={error ? "toast bad" : "toast"} role="status" hidden={!notice && !error}>
        {error || notice}
      </p>
    </>
  );
}
