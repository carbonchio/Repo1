import { placeGears } from "@/lib/gears";
import { GearTrain } from "../gear";

const W = 860;
const H = 320;
const MODULE = 8;
const GEARS = placeGears(
  [
    { teeth: 24, metal: "brass" },
    { teeth: 12, metal: "copper", from: 0, angle: -42 },
    { teeth: 18, metal: "iron", from: 1, angle: 38 },
    { teeth: 10, metal: "brass", from: 2, angle: 78 },
  ],
  MODULE,
  112,
  178,
);

// La pressione si legge come una dinamica musicale.
const DYNAMICS = ["pp", "p", "mp", "mf", "f", "ff"];
const point = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: +(r * Math.cos(a)).toFixed(2), y: +(r * Math.sin(a)).toFixed(2) };
};

function Dial() {
  return (
    <svg className="dial" viewBox="-100 -100 200 200">
      <circle r="98" fill="url(#ring)" stroke="#1c0e06" strokeWidth="2" />
      <circle r="84" fill="#3a200d" />
      <circle r="80" fill="url(#dial)" />
      {Array.from({ length: 8 }, (_, i) => {
        const p = point(91, i * 45 + 22.5);
        return <circle key={i} cx={p.x} cy={p.y} r="3.4" fill="#4b2c0e" stroke="#ffe9ad" strokeWidth="0.8" />;
      })}
      <path
        d={`M${point(70, 78).x} ${point(70, 78).y}A70 70 0 0 1 ${point(70, 125).x} ${point(70, 125).y}`}
        fill="none"
        stroke="#a5231a"
        strokeWidth="8"
      />
      {Array.from({ length: 26 }, (_, i) => {
        const deg = -125 + i * 10;
        const [a, b] = [point(i % 5 ? 68 : 62, deg), point(75, deg)];
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2a1608" strokeWidth={i % 5 ? 1.2 : 2.6} />;
      })}
      {DYNAMICS.map((mark, i) => {
        const p = point(47, -125 + i * 50);
        return (
          <text key={mark} x={p.x} y={p.y + 5} textAnchor="middle" className="dynamic">
            {mark}
          </text>
        );
      })}
      <g className="needle">
        <path d="M-3.5 16L0 -66L3.5 16Z" fill="#23120a" />
        <circle cy="18" r="6" fill="#23120a" />
      </g>
      <circle r="8" fill="url(#brass)" stroke="#1c0e06" />
      <path d="M-58 -46A74 74 0 0 1 20 -71A90 90 0 0 0 -58 -46Z" fill="#fff" opacity="0.5" />
    </svg>
  );
}

function Horn() {
  const petals = 9;
  return (
    <svg className="horn" viewBox="0 0 280 320">
      <path d="M36 262H228L240 300H24Z" fill="url(#mahogany)" stroke="#1c0e06" strokeWidth="2" />
      <rect x="28" y="250" width="208" height="14" rx="3" fill="url(#tube)" stroke="#1c0e06" strokeWidth="1.5" />
      <rect x="16" y="298" width="232" height="14" rx="3" fill="url(#tube)" stroke="#1c0e06" strokeWidth="1.5" />
      <path
        d="M92 281c10-14 24-8 24 0s-14 10-14 2m38-2c-10-14-24-8-24 0s14 10 14 2"
        fill="none"
        stroke="#e7bf68"
        strokeWidth="2"
      />
      <ellipse cx="104" cy="248" rx="74" ry="11" fill="#17100c" stroke="#e7bf68" strokeWidth="1.5" />
      <ellipse
        className="groove"
        cx="104"
        cy="248"
        rx="54"
        ry="7.5"
        fill="none"
        stroke="#6a5a4c"
        strokeDasharray="30 18"
      />
      <ellipse cx="104" cy="248" rx="20" ry="3.4" fill="#a5231a" />
      <g className="bellow">
        <path
          d="M52 246C34 180 60 130 118 132C144 126 158 96 168 34L238 176C196 150 160 150 130 158C84 154 72 190 78 238Z"
          fill="url(#bell)"
          stroke="#1c0e06"
          strokeWidth="2"
        />
        <path
          d="M58 226C46 178 70 140 122 142"
          fill="none"
          stroke="#fff3c9"
          strokeWidth="4"
          opacity="0.6"
          strokeLinecap="round"
        />
        <g transform="translate(203 105) rotate(-26)">
          {Array.from({ length: petals }, (_, i) => {
            const a = (i * 2 * Math.PI) / petals;
            return (
              <ellipse
                key={i}
                cx={(32 * Math.cos(a)).toFixed(2)}
                cy={(74 * Math.sin(a)).toFixed(2)}
                rx="15"
                ry="27"
                transform={`rotate(${((Math.atan2(74 * Math.sin(a), 32 * Math.cos(a)) * 180) / Math.PI + 90).toFixed(1)} ${(32 * Math.cos(a)).toFixed(2)} ${(74 * Math.sin(a)).toFixed(2)})`}
                fill="url(#bell)"
                stroke="#1c0e06"
                strokeWidth="1.5"
              />
            );
          })}
          <ellipse rx="40" ry="82" fill="url(#throat)" stroke="#5d380f" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  );
}

const Steam = ({ className }: { className: string }) => (
  <span className={`steam ${className}`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <i key={i} style={{ animationDelay: `${-i * 1.3}s` }} />
    ))}
  </span>
);

/** La macchina che calcola la classifica: ingranaggi, manometro e tromba da grammofono. */
export function SteampunkMachine({ running }: { running: boolean }) {
  return (
    <div className={running ? "machine running" : "machine"} aria-hidden>
      <div className="stage">
        <svg className="pipes" viewBox={`0 0 ${W} ${H}`}>
          <g fill="none" strokeLinecap="butt">
            {["M0 300H860", "M452 300V205", "M300 300V52Q300 30 322 30H372"].map((d) => (
              <g key={d}>
                <path d={d} stroke="#1c0e06" strokeWidth="20" />
                <path d={d} stroke="#7a4b18" strokeWidth="16" />
                <path d={d} stroke="#c99341" strokeWidth="9" />
                <path d={d} stroke="#fbe3a4" strokeWidth="2.5" />
              </g>
            ))}
          </g>
          {[
            [40, 286],
            [190, 286],
            [286, 262],
            [438, 262],
            [540, 286],
            [286, 90],
          ].map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="28"
              height="28"
              rx="4"
              fill="url(#ring)"
              stroke="#1c0e06"
              strokeWidth="1.5"
            />
          ))}
        </svg>
        <GearTrain gears={GEARS} module={MODULE} width={W} height={H} />
        <Steam className="steam-pipe" />
        <Dial />
        <Horn />
        <Steam className="steam-horn" />
        <span className="notes">
          {["♪", "♫", "♩", "♬", "♪"].map((n, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.28}s` }}>
              {n}
            </i>
          ))}
        </span>
      </div>
    </div>
  );
}
