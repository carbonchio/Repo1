"use client";

import { Gear } from "./gear";
import { useTheme } from "./theme";

/** Il simbolo accanto al nome del sito. */
export function Mark() {
  const { theme } = useTheme();
  if (theme === "steampunk") return <Gear teeth={12} metal="brass" />;
  return (
    <svg className="mark" viewBox="0 0 40 40" aria-hidden>
      {theme === "fantasy" && (
        <>
          <path d="M20 2L25 15L38 20L25 25L20 38L15 25L2 20L15 15Z" fill="#f0cd74" stroke="#5a3a12" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="4.5" fill="#c23a4b" stroke="#5a3a12" strokeWidth="1.5" />
        </>
      )}
      {theme === "scifi" && (
        <>
          <circle cx="20" cy="20" r="10" fill="#ff5a1f" />
          <ellipse
            cx="20"
            cy="20"
            rx="18"
            ry="5.5"
            fill="none"
            stroke="#10162b"
            strokeWidth="3"
            transform="rotate(-22 20 20)"
          />
          <path d="M11 16.5A10 10 0 0 1 29 16L12 23Z" fill="#ff5a1f" />
        </>
      )}
      {theme === "anime" && (
        <>
          <path d="M19 38Q18 26 21 17" fill="none" stroke="#5b7f3a" strokeWidth="3" strokeLinecap="round" />
          <path d="M21 20Q4 20 3 5Q20 4 21 20Z" fill="#6fa548" />
          <path d="M21 17Q23 3 37 4Q38 18 21 17Z" fill="#9cc65a" />
        </>
      )}
    </svg>
  );
}

/** Medaglia dietro al numero delle prime due posizioni. */
export function Medal({ position }: { position: number }) {
  const { theme } = useTheme();
  if (theme === "steampunk") {
    return <Gear teeth={position === 1 ? 18 : 16} metal={position === 1 ? "copper" : "iron"} />;
  }
  return <i className="medal turn" aria-hidden />;
}
