"use client";

import { useEffect, useState } from "react";
import { ThemePicker } from "./theme";

const KEY = "ingranaggi-fermi";

/** Piè di pagina. `picker` aggiunge la scelta dello stile dove manca la barra in alto. */
export function MotionSwitch({ picker }: { picker: boolean }) {
  const [still, setStill] = useState(false);

  useEffect(() => {
    try {
      setStill(localStorage.getItem(KEY) === "1");
    } catch {
      // Memoria del browser non disponibile: la scelta vale solo per questa pagina.
    }
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", still);
  }, [still]);

  return (
    <footer className="foot">
      {picker && <ThemePicker />}
      <button
        type="button"
        className="quiet"
        onClick={() => {
          setStill(!still);
          try {
            localStorage.setItem(KEY, still ? "0" : "1");
          } catch {}
        }}
      >
        {still ? "Avvia le animazioni" : "Ferma le animazioni"}
      </button>
    </footer>
  );
}
