/** Stazione orbitale: pannelli bianchi, arancio di segnalazione e un ologramma al centro. */

const BARS = 14;

function Ring({ r, dash, dots }: { r: number; dash: string; dots: number[] }) {
  return (
    <svg viewBox="-150 -150 300 300">
      <circle r={r} fill="none" stroke="#8fe3ff" strokeWidth="3" strokeDasharray={dash} />
      {dots.map((d) => (
        <circle key={d} cx={+(r * Math.cos(d)).toFixed(2)} cy={+(r * Math.sin(d)).toFixed(2)} r="7" fill="#ff5a1f" />
      ))}
    </svg>
  );
}

export function ScifiMachine({ running }: { running: boolean }) {
  return (
    <div className={running ? "machine running" : "machine"} aria-hidden>
      <div className="stage">
        <svg className="pipes" viewBox="0 0 860 320">
          <defs>
            <linearGradient id="hull-white" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#b9c3d3" />
            </linearGradient>
            <radialGradient id="holo" cx="0.4" cy="0.35">
              <stop offset="0" stopColor="#d9f7ff" stopOpacity="0.95" />
              <stop offset="0.6" stopColor="#3f8dff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#2746ff" stopOpacity="0.35" />
            </radialGradient>
            <linearGradient id="ray" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8fe3ff" stopOpacity="0" />
              <stop offset="1" stopColor="#8fe3ff" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path d="M20 312L52 268H808L840 312Z" fill="url(#hull-white)" stroke="#10162b" strokeWidth="3" />
          <path d="M52 268H808L804 276H56Z" fill="#ff5a1f" />
          <path d="M250 312L262 276M610 312L598 276" stroke="#10162b" strokeWidth="2" />
          {[90, 112, 134, 156].map((x, i) => (
            <rect
              key={x}
              className="blink"
              style={{ animationDelay: `${i * 0.4}s` }}
              x={x}
              y="286"
              width="14"
              height="10"
              fill={i % 2 ? "#2746ff" : "#ff5a1f"}
            />
          ))}
          <path d="M660 291H780M660 300H740" stroke="#10162b" strokeWidth="4" />

          {/* Robot addetto al conteggio */}
          <g className="robot">
            <path d="M148 98V66" stroke="#10162b" strokeWidth="5" />
            <circle className="blink" cx="148" cy="60" r="9" fill="#ff5a1f" stroke="#10162b" strokeWidth="3" />
            <path
              d="M92 190V136Q92 96 148 96Q204 96 204 136V190Z"
              fill="url(#hull-white)"
              stroke="#10162b"
              strokeWidth="4"
            />
            <rect x="104" y="128" width="88" height="38" rx="19" fill="#10162b" />
            <g className="robot-eyes" fill="#8fe3ff">
              <rect x="120" y="138" width="16" height="18" rx="4" />
              <rect x="160" y="138" width="16" height="18" rx="4" />
            </g>
            <path d="M84 134h-14v34h14M212 134h14v34h-14" fill="#ff5a1f" stroke="#10162b" strokeWidth="4" />
          </g>
          <path
            d="M76 268V214Q76 196 96 196H200Q220 196 220 214V268Z"
            fill="url(#hull-white)"
            stroke="#10162b"
            strokeWidth="4"
          />
          <path d="M76 226H220" stroke="#10162b" strokeWidth="3" />
          <path d="M126 250a7 6 0 1 1-4-6V214l22-5v30a7 6 0 1 1-4-6V218l-14 3Z" fill="#2746ff" />

          {/* Proiettore */}
          <path d="M340 70H520L470 252H390Z" fill="url(#ray)" />
          <path d="M372 268L388 246H472L488 268Z" fill="#2b355c" stroke="#10162b" strokeWidth="3" />
          <ellipse cx="430" cy="246" rx="42" ry="7" fill="#8fe3ff" />
          <circle cx="430" cy="138" r="62" fill="url(#holo)" />
          <g fill="none" stroke="#e9fbff" strokeWidth="2" strokeOpacity="0.85">
            <ellipse cx="430" cy="138" rx="62" ry="18" />
            <path d="M377 106H483M377 170H483" />
            <ellipse className="meridian" cx="430" cy="138" rx="34" ry="62" />
          </g>

          {/* Equalizzatore */}
          <path d="M604 78H806L820 92V244H590V92Z" fill="#10162b" stroke="#dfe6f0" strokeWidth="6" />
          <path d="M604 78H806" stroke="#ff5a1f" strokeWidth="6" />
          {Array.from({ length: BARS }, (_, i) => (
            <rect
              key={i}
              className="eq"
              x={606 + i * 14.4}
              y="104"
              width="10"
              height="128"
              fill={i % 5 === 2 ? "#ff5a1f" : "#8fe3ff"}
              style={{ animationDelay: `${-((i * 37) % 11) * 0.13}s`, scale: `1 ${0.2 + ((i * 29) % 60) / 100}` }}
            />
          ))}
          <path d="M600 136H812M600 168H812M600 200H812" stroke="#10162b" strokeWidth="4" />
        </svg>
        <span className="gear orbit one">
          <span className="turn" style={{ animationDuration: "14s" }}>
            <Ring r={128} dash="70 14 6 14" dots={[0.4, 2.6]} />
          </span>
        </span>
        <span className="gear orbit two">
          <span className="turn" style={{ animationDuration: "9s", animationDirection: "reverse" }}>
            <Ring r={128} dash="8 10" dots={[1.5]} />
          </span>
        </span>
      </div>
    </div>
  );
}

export function ScifiWindow() {
  const oct = "M178 62H342L458 178V342L342 458H178L62 342V178Z";
  return (
    <div className="porthole octagon" aria-hidden>
      <svg viewBox="0 0 520 520">
        <defs>
          <clipPath id="oct">
            <path d={oct} />
          </clipPath>
          <radialGradient id="planet" cx="0.32" cy="0.3">
            <stop offset="0" stopColor="#ffd9b8" />
            <stop offset="0.45" stopColor="#ff7a3c" />
            <stop offset="1" stopColor="#6b1430" />
          </radialGradient>
          <radialGradient id="nebula" cx="0.7" cy="0.25">
            <stop offset="0" stopColor="#4a3fd0" />
            <stop offset="0.5" stopColor="#1a1f63" />
            <stop offset="1" stopColor="#060a1c" />
          </radialGradient>
          <linearGradient id="frame-white" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#aab5c8" />
          </linearGradient>
        </defs>
        <g clipPath="url(#oct)">
          <rect width="520" height="520" fill="url(#nebula)" />
          {Array.from({ length: 46 }, (_, i) => (
            <circle
              key={i}
              cx={60 + ((i * 97) % 400)}
              cy={60 + ((i * 61) % 400)}
              r={1 + (i % 3) * 0.8}
              fill="#fff"
              opacity={0.5 + (i % 5) * 0.1}
            />
          ))}
          <g className="cloud far">
            <circle cx="210" cy="320" r="112" fill="url(#planet)" />
            <path
              d="M104 296Q210 330 318 288M102 336Q206 372 316 334M118 384Q204 410 290 392"
              stroke="#ffd0a0"
              strokeOpacity="0.55"
              strokeWidth="9"
              fill="none"
            />
            <path
              d="M44 352Q30 330 108 300M314 296Q392 268 398 288Q400 330 220 372Q70 398 44 352"
              stroke="#ffe9d2"
              strokeWidth="12"
              fill="none"
            />
            <path d="M52 362Q90 392 230 360Q380 322 390 294" stroke="#ff9a5c" strokeWidth="5" fill="none" />
          </g>
          <circle cx="386" cy="148" r="26" fill="#c9d4ea" />
          <path d="M376 140a6 6 0 1 0 1 0M394 156a4 4 0 1 0 1 0" fill="#97a6c6" />
          <g className="airship">
            <g className="bob" transform="translate(0 -10)">
              <path className="thrust" d="M176 226L112 240L176 254Z" fill="#8fe3ff" />
              <path
                d="M186 212L214 176H250L240 214ZM186 268L214 304H250L240 266Z"
                fill="#ff5a1f"
                stroke="#10162b"
                strokeWidth="3"
              />
              <path
                d="M174 218H300Q352 222 380 240Q352 258 300 262H174Z"
                fill="url(#frame-white)"
                stroke="#10162b"
                strokeWidth="3"
              />
              <path d="M306 226Q336 228 352 238H302Z" fill="#2746ff" stroke="#10162b" strokeWidth="2.5" />
              <path d="M190 240H284" stroke="#ff5a1f" strokeWidth="7" />
              <path d="M174 214H160V266H174Z" fill="#2b355c" stroke="#10162b" strokeWidth="3" />
            </g>
          </g>
        </g>
        <path d={oct} fill="none" stroke="#10162b" strokeWidth="52" />
        <path d={oct} fill="none" stroke="url(#frame-white)" strokeWidth="45" />
        <path d={oct} fill="none" stroke="#10162b" strokeWidth="7" />
        <path d="M190 40H330" stroke="#ff5a1f" strokeWidth="10" />
        <path d="M44 210V310M476 210V310" stroke="#2746ff" strokeWidth="6" strokeDasharray="16 8" />
        {[
          [178, 62],
          [342, 62],
          [458, 178],
          [458, 342],
          [342, 458],
          [178, 458],
          [62, 342],
          [62, 178],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <circle r="8" fill="#dfe6f0" stroke="#10162b" strokeWidth="3" />
            <path d="M-4 0H4M0 -4V4" stroke="#10162b" strokeWidth="2" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ScifiBackdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <span className="gear station">
        <span className="turn" style={{ animationDuration: "160s" }}>
          <svg viewBox="-300 -300 600 600">
            <circle r="262" fill="none" stroke="#dfe6f0" strokeWidth="44" />
            <circle r="262" fill="none" stroke="#7f8cab" strokeWidth="36" strokeDasharray="4 64" />
            <circle r="262" fill="none" stroke="#ffcf8a" strokeWidth="9" strokeDasharray="12 17" />
            <circle r="236" fill="none" stroke="#8d99b5" strokeWidth="8" />
            {[0, 60, 120].map((a) => (
              <path key={a} d="M-240 -10H240V10H-240Z" fill="#c3ccdc" transform={`rotate(${a})`} />
            ))}
            <circle r="62" fill="#eef1f6" stroke="#8d99b5" strokeWidth="8" />
            <circle r="26" fill="#ff5a1f" />
          </svg>
        </span>
      </span>
      {Array.from({ length: 14 }, (_, i) => (
        <i
          key={i}
          className="firefly"
          style={{ left: `${(i * 41 + 7) % 100}%`, top: `${(i * 29 + 4) % 96}%`, animationDelay: `${-i * 0.9}s` }}
        />
      ))}
    </div>
  );
}
