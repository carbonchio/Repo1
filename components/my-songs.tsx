"use client";

import { useState, useTransition, type FormEvent } from "react";
import { addSongAction, removeSongAction, searchAction, type Result } from "@/app/actions";
import { MAX_SONGS_PER_USER } from "@/lib/rules";
import type { MySong } from "@/lib/store";
import type { Suggestion } from "@/lib/youtube";
import { SongLabel } from "./song-label";

export function MySongs({ songs }: { songs: MySong[] }) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [found, setFound] = useState<Suggestion[] | null>(null);
  const [confirming, setConfirming] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searching, startSearch] = useTransition();
  const [saving, startSave] = useTransition();
  const left = MAX_SONGS_PER_USER - songs.length;

  async function call<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
    setError("");
    setNotice("");
    let result: Result<T>;
    try {
      result = await run();
    } catch {
      result = { ok: false, message: "Il sito non risponde. Controlla la connessione e riprova." };
    }
    if (!result.ok) setError(result.message);
    return result;
  }

  function search(event: FormEvent) {
    event.preventDefault();
    startSearch(async () => {
      const result = await call(() => searchAction(title, artist));
      setFound(result.ok ? result.data : null);
    });
  }

  function add(song: { title: string; artist: string; videoId: string | null }) {
    startSave(async () => {
      if (!(await call(() => addSongAction(song))).ok) return;
      setNotice(`${song.title.trim()} è in elenco.`);
      setFound(null);
      setTitle("");
      setArtist("");
    });
  }

  function remove(song: MySong) {
    startSave(async () => {
      const result = await call(() => removeSongAction(song.id));
      setConfirming(null);
      if (result.ok) setNotice(`${song.title} non è più in elenco.`);
    });
  }

  return (
    <>
      <div className="head">
        <h1>Le mie canzoni</h1>
        <p>
          {left > 0
            ? `Puoi proporre ancora ${left} ${left === 1 ? "canzone" : "canzoni"} su ${MAX_SONGS_PER_USER}.`
            : `Hai proposto tutte le tue ${MAX_SONGS_PER_USER} canzoni. Togline una per aggiungerne un’altra.`}
        </p>
      </div>

      {left > 0 && (
        <form className="search panel" onSubmit={search}>
          <label>
            Titolo
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} autoComplete="off" />
          </label>
          <label>
            Autore
            <input value={artist} onChange={(e) => setArtist(e.target.value)} maxLength={200} autoComplete="off" />
          </label>
          <div className="search-actions">
            <button type="submit" className="primary" disabled={searching || !(title.trim() || artist.trim())}>
              {searching ? "Cerco…" : "Cerca su YouTube"}
            </button>
            {title.trim() && (
              <button
                type="button"
                className="quiet"
                disabled={saving}
                onClick={() => add({ title, artist, videoId: null })}
              >
                Aggiungi senza video
              </button>
            )}
          </div>
        </form>
      )}
      <p className="error" role="alert">
        {error}
      </p>
      <p className="notice" role="status">
        {notice}
      </p>

      {left > 0 && found && (
        <section className="found panel" aria-label="Suggerimenti da YouTube">
          <h2>{found.length ? "Quale di queste?" : "Nessun video trovato"}</h2>
          {found.length === 0 && <p>Prova con meno parole, oppure aggiungi la canzone senza video.</p>}
          <ul>
            {found.map((s) => (
              <li key={s.videoId}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://i.ytimg.com/vi/${s.videoId}/mqdefault.jpg`}
                  alt=""
                  width={128}
                  height={72}
                  loading="lazy"
                />
                <div className="song-label">
                  <span className="song-title">{s.title}</span>
                  <span className="song-meta">{s.artist}</span>
                  <span className="video-title">
                    {s.videoTitle}, dal canale {s.channel}
                  </span>
                </div>
                <button type="button" disabled={saving} onClick={() => add(s)}>
                  Aggiungi<span className="sr"> {s.videoTitle}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {songs.length ? (
        <ul className="mine-list panel">
          {songs.map((s) => (
            <li key={s.id}>
              <SongLabel {...s} />
              {confirming === s.id ? (
                <span className="confirm">
                  {s.votes > 0 && <span>{s.votes === 1 ? "Si perde 1 voto." : `Si perdono ${s.votes} voti.`}</span>}
                  <button type="button" className="danger" disabled={saving} onClick={() => remove(s)}>
                    Togli<span className="sr"> {s.title}</span>
                  </button>
                  <button type="button" className="quiet" onClick={() => setConfirming(null)}>
                    Tieni
                  </button>
                </span>
              ) : (
                <button type="button" className="quiet" onClick={() => setConfirming(s.id)}>
                  Togli<span className="sr"> {s.title}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        !found && <p className="empty panel">Non hai ancora proposto canzoni. Cerca la prima qui sopra.</p>
      )}
    </>
  );
}
