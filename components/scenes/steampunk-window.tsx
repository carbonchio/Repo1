import { placeGears } from "@/lib/gears";
import { GearTrain } from "../gear";

const GEARS = placeGears(
  [
    { teeth: 26, metal: "copper" },
    { teeth: 14, metal: "iron", from: 0, angle: 20 },
    { teeth: 22, metal: "brass", from: 1, angle: -12 },
  ],
  9,
  92,
  410,
);
const TOP = placeGears(
  [
    { teeth: 20, metal: "brass" },
    { teeth: 12, metal: "copper", from: 0, angle: 68 },
  ],
  9,
  420,
  76,
);
const RIBS = [-0.72, -0.4, 0, 0.4, 0.72];

/** Un oblò da cui si vede passare il dirigibile del gruppo. */
export function SteampunkWindow() {
  return (
    <div className="porthole" aria-hidden>
      <GearTrain gears={GEARS} module={9} width={520} height={520} />
      <GearTrain gears={TOP} module={9} width={520} height={520} />
      <svg viewBox="0 0 520 520">
        <defs>
          <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#12222c" />
            <stop offset="0.5" stopColor="#4d4a4a" />
            <stop offset="0.78" stopColor="#c0763a" />
            <stop offset="1" stopColor="#f3c06b" />
          </linearGradient>
          <linearGradient id="hull" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f0d9a2" />
            <stop offset="0.45" stopColor="#b9552f" />
            <stop offset="1" stopColor="#4d1c10" />
          </linearGradient>
          <clipPath id="glass">
            <circle cx="260" cy="260" r="168" />
          </clipPath>
        </defs>
        <g clipPath="url(#glass)">
          <rect x="90" y="90" width="340" height="340" fill="url(#sky)" />
          <circle cx="342" cy="168" r="30" fill="#f7e8bd" />
          <circle cx="334" cy="160" r="6" fill="#dcc88f" />
          <circle cx="350" cy="178" r="4" fill="#dcc88f" />
          {[
            [150, 160],
            [200, 130],
            [260, 118],
            [290, 190],
            [135, 220],
            [395, 235],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.6" fill="#fff3cf" />
          ))}
          <g className="cloud far" fill="#e7b277" opacity="0.45">
            <path d="M60 330q20-32 52-18q22-34 58-8q34-14 46 26Z" />
            <path d="M330 300q20-26 46-14q22-28 50-4q24-6 34 18Z" />
          </g>
          <g className="airship">
            <g className="bob">
              <path d="M172 232L132 206L140 240L130 274L172 250Z" fill="#7a2f1a" stroke="#1c0e06" strokeWidth="2" />
              <ellipse cx="258" cy="240" rx="98" ry="42" fill="url(#hull)" stroke="#1c0e06" strokeWidth="2" />
              {RIBS.map((k) => (
                <ellipse
                  key={k}
                  cx={258 + k * 98}
                  cy="240"
                  rx={k === 0 ? 0.5 : 5}
                  ry={(42 * Math.sqrt(1 - k * k)).toFixed(2)}
                  fill="none"
                  stroke="#1c0e06"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                />
              ))}
              <path d="M162 234Q258 222 354 234M162 246Q258 262 354 246" fill="none" stroke="#e7bf68" strokeWidth="2" />
              <circle cx="356" cy="240" r="6" fill="url(#brass)" />
              <text x="258" y="250" textAnchor="middle" className="hull-note">
                ♫
              </text>
              <path d="M214 280L224 302M302 280L292 302M258 283V302" stroke="#1c0e06" strokeWidth="2" />
              <path d="M210 302H306L294 326H222Z" fill="url(#mahogany)" stroke="#1c0e06" strokeWidth="2" />
              {[230, 250, 270].map((x) => (
                <rect key={x} x={x} y="307" width="12" height="10" rx="2" fill="#ffc45e" />
              ))}
              <path d="M210 314H196" stroke="#c99341" strokeWidth="4" />
              <ellipse className="propeller" cx="194" cy="314" rx="3" ry="19" fill="#d9a849" stroke="#1c0e06" />
            </g>
          </g>
          <g className="cloud near" fill="#f6d9a6" opacity="0.8">
            <path d="M40 420q24-60 84-34q30-46 84-8q50-24 74 42Z" />
            <path d="M300 430q20-44 66-26q34-38 78-6q40-10 52 32Z" />
          </g>
        </g>
        <circle cx="260" cy="260" r="186" fill="none" stroke="#1c0e06" strokeWidth="44" />
        <circle cx="260" cy="260" r="186" fill="none" stroke="url(#ring)" strokeWidth="40" />
        <circle cx="260" cy="260" r="171" fill="none" stroke="#3a200d" strokeWidth="6" />
        <circle cx="260" cy="260" r="200" fill="none" stroke="#5d380f" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          const [x, y] = [260 + 187 * Math.cos(a), 260 + 187 * Math.sin(a)];
          return (
            <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${i * 47})`}>
              <circle r="9" fill="url(#brass)" stroke="#3a200d" strokeWidth="1.5" />
              <path d="M-6 0H6" stroke="#3a200d" strokeWidth="2" />
            </g>
          );
        })}
        <path d="M130 200A146 146 0 0 1 236 116A170 170 0 0 0 130 200Z" fill="#fff" opacity="0.28" />
      </svg>
    </div>
  );
}
