"use client";

import { useEffect, useState } from "react";

const KEY = "ingranaggi-fermi";

export function MotionSwitch() {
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
        {still ? "Avvia gli ingranaggi" : "Ferma gli ingranaggi"}
      </button>
    </footer>
  );
}
