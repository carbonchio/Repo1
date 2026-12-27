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
        <path
          d="M14 31a5.5 4.5 0 1 1-3-4V8l20-5v21a5.5 4.5 0 1 1-3-4V11l-14 3.5Z"
          fill="#ff4f93"
          stroke="#17131f"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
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
