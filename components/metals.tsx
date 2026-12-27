/** Sfumature condivise da tutti i disegni SVG della pagina. */
export function Metals() {
  return (
    <svg width="0" height="0" className="metals" aria-hidden>
      <defs>
        <radialGradient id="brass">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.35" stopColor="#d9a849" />
          <stop offset="0.7" stopColor="#a87327" />
          <stop offset="0.86" stopColor="#e7bf68" />
          <stop offset="1" stopColor="#7d5219" />
        </radialGradient>
        <radialGradient id="copper">
          <stop offset="0" stopColor="#ffd2b0" />
          <stop offset="0.35" stopColor="#c56f41" />
          <stop offset="0.7" stopColor="#8f4322" />
          <stop offset="0.86" stopColor="#d9895c" />
          <stop offset="1" stopColor="#642a13" />
        </radialGradient>
        <radialGradient id="iron">
          <stop offset="0" stopColor="#b5aca2" />
          <stop offset="0.4" stopColor="#6b625a" />
          <stop offset="0.72" stopColor="#443d38" />
          <stop offset="0.86" stopColor="#80766c" />
          <stop offset="1" stopColor="#2b2623" />
        </radialGradient>
        <linearGradient id="tube" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5f3b12" />
          <stop offset="0.3" stopColor="#f8dc97" />
          <stop offset="0.6" stopColor="#b9812f" />
          <stop offset="1" stopColor="#4c2d0c" />
        </linearGradient>
        <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffeeb8" />
          <stop offset="0.35" stopColor="#bd8432" />
          <stop offset="0.6" stopColor="#6e4414" />
          <stop offset="1" stopColor="#e3b75f" />
        </linearGradient>
        <radialGradient id="dial" cx="0.45" cy="0.4">
          <stop offset="0" stopColor="#fbf0d0" />
          <stop offset="0.8" stopColor="#e6d09a" />
          <stop offset="1" stopColor="#b7985a" />
        </radialGradient>
        <linearGradient id="bell" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe3a4" />
          <stop offset="0.45" stopColor="#c08836" />
          <stop offset="1" stopColor="#5d380f" />
        </linearGradient>
        <radialGradient id="throat" cx="0.4" cy="0.55">
          <stop offset="0" stopColor="#1c0d05" />
          <stop offset="0.45" stopColor="#6d3f13" />
          <stop offset="0.85" stopColor="#d39e47" />
          <stop offset="1" stopColor="#fbe3a4" />
        </radialGradient>
        <linearGradient id="mahogany" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#84442a" />
          <stop offset="0.5" stopColor="#5a2a18" />
          <stop offset="1" stopColor="#34160c" />
        </linearGradient>
      </defs>
    </svg>
  );
}
