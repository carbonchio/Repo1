/** Bosco incantato: bardi, candele, cerchi magici e un drago di passaggio. */

/** Segni runici in un riquadro 12 x 18, disegnati perché non tutti i telefoni hanno i caratteri. */
const RUNES = [
  "M2 18V0M2 6L11 1M2 12L11 7",
  "M2 18V0L10 6V18",
  "M3 18V0M3 5L10 9L3 13",
  "M2 18V0L10 5M2 7L10 12",
  "M2 18V0L10 5L3 9L10 18",
  "M10 1L3 9L10 17",
  "M1 1L11 17M11 1L1 17",
  "M3 18V0L10 5L3 9",
  "M2 18V0M10 18V0M2 6L10 12",
  "M6 18V0M1 6L11 12",
  "M6 18V0M1 6L6 0L11 6",
  "M6 0L1 6L6 12L11 6ZM6 12L1 18M6 12L11 18",
];
const at = (r: number, deg: number) =>
  [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)].map((v) => +v.toFixed(2));

function MagicCircle() {
  const star = (n: number, skip: number, r: number) =>
    Array.from({ length: n + 1 }, (_, i) => at(r, ((i * skip) % n) * (360 / n) - 90).join(" ")).join("L");
  return (
    <svg viewBox="-150 -150 300 300">
      <g fill="none" stroke="#9ff3d6" strokeWidth="2.5">
        <circle r="144" />
        <circle r="116" />
        <circle r="62" strokeDasharray="4 7" />
        <path d={`M${star(3, 1, 116)}Z`} />
        <path d={`M${star(3, 1, 116)}Z`} transform="rotate(180)" />
        <path d={`M${star(7, 3, 116)}Z`} strokeOpacity="0.65" />
      </g>
      {RUNES.map((rune, i) => (
        <path key={rune} d={rune} className="rune" transform={`rotate(${i * 30}) translate(-6 -139)`} />
      ))}
    </svg>
  );
}

function Candle({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="glow" cy={-h - 16} r="34" fill="url(#candle-glow)" />
      <path
        d={`M-11 0V${-h}Q-6 ${-h - 7} 0 ${-h}Q6 ${-h + 7} 11 ${-h}V0Z`}
        fill="#f2e3bd"
        stroke="#4a3216"
        strokeWidth="2"
      />
      <path d={`M-11 ${-h + 4}q4 16 0 24M8 ${-h + 4}q5 8 1 15`} stroke="#d3b981" strokeWidth="4" fill="none" />
      <path
        className="flame"
        d={`M0 ${-h - 34}Q11 ${-h - 14} 0 ${-h - 3}Q-11 ${-h - 14} 0 ${-h - 34}Z`}
        fill="#ffc447"
        stroke="#e5652a"
        strokeWidth="2"
      />
    </g>
  );
}

export function FantasyMachine({ running }: { running: boolean }) {
  return (
    <div className={running ? "machine running" : "machine"} aria-hidden>
      <div className="stage">
        <span className="gear spell">
          <span className="turn" style={{ animationDuration: "36s" }}>
            <MagicCircle />
          </span>
        </span>
        <svg className="pipes" viewBox="0 0 860 320">
          <defs>
            <radialGradient id="candle-glow">
              <stop offset="0" stopColor="#ffd77a" stopOpacity="0.8" />
              <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="orb" cx="0.38" cy="0.3">
              <stop offset="0" stopColor="#f4fffb" />
              <stop offset="0.35" stopColor="#8be4d2" />
              <stop offset="0.75" stopColor="#5b57b8" />
              <stop offset="1" stopColor="#25184f" />
            </radialGradient>
            <linearGradient id="oak" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8a5a30" />
              <stop offset="1" stopColor="#452a14" />
            </linearGradient>
          </defs>
          <path d="M40 286H820L800 312H60Z" fill="url(#oak)" stroke="#2a180a" strokeWidth="3" />
          <path d="M70 297H350M420 303H640M690 296H790" stroke="#2a180a" strokeOpacity="0.6" strokeWidth="2" />

          <Candle x={86} y={286} h={74} />
          <Candle x={118} y={286} h={44} />
          <Candle x={786} y={286} h={58} />

          {/* Grimorio aperto con note che si alzano */}
          <g transform="translate(236 0)">
            <path
              d="M-104 286Q-60 262 0 280Q60 262 104 286L98 246Q56 224 0 244Q-56 224 -98 246Z"
              fill="#7b2434"
              stroke="#2a180a"
              strokeWidth="3"
            />
            <path
              d="M-94 272Q-50 246 0 268V240Q-50 214 -90 238ZM94 272Q50 246 0 268V240Q50 214 90 238Z"
              fill="#f6e8c4"
              stroke="#6b4a22"
              strokeWidth="2"
            />
            <path
              d="M-78 246Q-46 232 -14 248M-79 254Q-46 240 -14 256M78 246Q46 232 14 248M79 254Q46 240 14 256"
              stroke="#8a6a3c"
              strokeWidth="2"
              fill="none"
            />
          </g>

          {/* Sfera di cristallo */}
          <path d="M376 286Q392 256 400 246H460Q468 256 484 286Z" fill="#c9993f" stroke="#3d2708" strokeWidth="3" />
          <path
            d="M390 250Q376 226 388 206M470 250Q484 226 472 206M430 252V238"
            stroke="#e8c265"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="430" cy="172" r="74" fill="url(#orb)" stroke="#1c123d" strokeWidth="3" />
          <g className="mist">
            <path
              d="M378 186Q404 156 432 180T486 172"
              stroke="#d5fff2"
              strokeOpacity="0.7"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M388 208Q416 190 440 208T478 200"
              stroke="#f0c6ff"
              strokeOpacity="0.6"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
          <path
            d="M382 140Q392 118 414 110"
            stroke="#fff"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Liuto del bardo */}
          <g className="lute">
            <path d="M650 78L668 72L690 150L672 156Z" fill="#6b3d1c" stroke="#2a180a" strokeWidth="3" />
            <path d="M652 78L618 58L624 46L668 72Z" fill="#6b3d1c" stroke="#2a180a" strokeWidth="3" />
            <path
              d="M632 50l-6-12M644 56l-5-13M640 72l-9 10M628 66l-9 9"
              stroke="#e8c265"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M672 146Q634 176 644 232Q658 290 712 284Q768 276 768 222Q764 164 694 140Z"
              fill="#c8813a"
              stroke="#2a180a"
              strokeWidth="3"
            />
            <path
              d="M684 150Q652 180 660 230Q672 274 710 270"
              fill="none"
              stroke="#efb468"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="706" cy="208" r="20" fill="#2a180a" stroke="#f0cd74" strokeWidth="4" />
            <path d="M698 252L738 242" stroke="#2a180a" strokeWidth="7" strokeLinecap="round" />
            <path d="M656 80L708 250M661 78L717 247M666 76L727 245" stroke="#fff3cf" strokeWidth="1.6" />
          </g>
        </svg>
        <span className="notes">
          {["✦", "♪", "✧", "♫", "✦"].map((n, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.28}s` }}>
              {n}
            </i>
          ))}
        </span>
        <span className="wisps">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ left: `${14 + i * 3.1}%`, animationDelay: `${-i * 0.7}s` }} />
          ))}
        </span>
      </div>
    </div>
  );
}

export function FantasyWindow() {
  return (
    <div className="porthole arch" aria-hidden>
      <svg viewBox="0 0 520 520">
        <defs>
          <linearGradient id="night" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#0d1738" />
            <stop offset="0.6" stopColor="#3b3f86" />
            <stop offset="1" stopColor="#d59ab0" />
          </linearGradient>
          <clipPath id="arch">
            <path d="M110 480V250Q110 96 260 40Q410 96 410 250V480Z" />
          </clipPath>
          <linearGradient id="stone" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#a9a89a" />
            <stop offset="1" stopColor="#5b6159" />
          </linearGradient>
        </defs>
        <g clipPath="url(#arch)">
          <rect width="520" height="520" fill="url(#night)" />
          <circle cx="318" cy="178" r="62" fill="#fdf3cf" />
          <path d="M300 150a14 14 0 1 0 1 0M338 196a9 9 0 1 0 1 0M330 142a6 6 0 1 0 1 0" fill="#ead9a4" />
          {[
            [150, 200],
            [190, 130],
            [240, 96],
            [236, 180],
            [380, 260],
            [160, 270],
            [390, 150],
          ].map(([x, y]) => (
            <path
              key={`${x}`}
              d={`M${x} ${y - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5Z`}
              fill="#fff6d4"
            />
          ))}
          <path d="M80 400L170 300L230 360L300 290L380 370L450 320V520H80Z" fill="#4c4c8e" />
          <g className="airship">
            <g className="bob">
              {/* Drago */}
              <path
                className="wing"
                d="M262 236Q226 170 168 178Q196 194 196 212Q212 206 220 222Q236 218 246 240Z"
                fill="#8c2f45"
                stroke="#1d0f26"
                strokeWidth="3"
              />
              <path
                d="M158 262Q192 280 232 252Q270 226 306 240Q330 226 338 208L346 220Q366 222 380 238Q364 242 352 240Q340 262 306 268Q262 284 226 278Q188 290 158 262Z"
                fill="#b5405a"
                stroke="#1d0f26"
                strokeWidth="3"
              />
              <path d="M158 262L136 250L144 270L130 280L158 274Z" fill="#8c2f45" stroke="#1d0f26" strokeWidth="3" />
              <path d="M332 206L322 190M342 212L340 194" stroke="#f0cd74" strokeWidth="5" strokeLinecap="round" />
              <circle cx="352" cy="228" r="3.4" fill="#ffe27a" />
              <path
                className="wing"
                d="M284 240Q276 160 214 142Q234 168 230 188Q246 186 250 206Q264 206 262 242Z"
                fill="#d2607a"
                stroke="#1d0f26"
                strokeWidth="3"
              />
            </g>
          </g>
          {/* Castello */}
          <path
            d="M196 520V396H180V340L196 316L212 340V372H234V330L254 296L274 330V356H300V318L316 290L332 318V396H346V520Z"
            fill="#241c46"
          />
          <path
            d="M254 296V274l20 7-20 7M316 290V270l18 6-18 6M196 316V298l16 5-16 6"
            stroke="#241c46"
            strokeWidth="3"
            fill="#c23a4b"
          />
          <path
            d="M190 350h10v14h-10ZM248 338h11v16h-11ZM311 328h10v15h-10ZM248 380h11v16h-11ZM216 400h9v14h-9ZM290 390h9v14h-9Z"
            fill="#ffcf6b"
          />
          <path d="M80 520V430Q140 398 200 436Q270 470 330 430Q400 400 450 440V520Z" fill="#173b34" />
          <g className="cloud near" fill="#f3d9e8" opacity="0.55">
            <path d="M60 470q30-40 90-20q40-30 90 0q60-26 100 6q60-20 110 24v60H60Z" />
          </g>
        </g>
        <path d="M110 480V250Q110 96 260 40Q410 96 410 250V480Z" fill="none" stroke="#23261f" strokeWidth="46" />
        <path
          d="M110 480V250Q110 96 260 40Q410 96 410 250V480Z"
          fill="none"
          stroke="url(#stone)"
          strokeWidth="40"
          strokeDasharray="58 4"
        />
        <path d="M260 60V480M130 300H390" stroke="#23261f" strokeWidth="9" />
        <path d="M260 60V480M130 300H390" stroke="#c9993f" strokeWidth="4" />
        <path d="M66 480H454V508H66Z" fill="url(#stone)" stroke="#23261f" strokeWidth="4" />
        {/* Edera */}
        <path
          d="M94 500Q70 420 100 350Q124 290 96 230Q90 170 138 120M428 500Q446 440 420 390Q404 350 426 310"
          fill="none"
          stroke="#2f6b3c"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {[
          [88, 440, 20],
          [84, 400, 150],
          [110, 340, 10],
          [112, 300, 170],
          [96, 256, 200],
          [98, 206, 20],
          [118, 150, 40],
          [440, 450, 10],
          [424, 400, 170],
          [412, 352, 20],
          [424, 320, 60],
        ].map(([x, y, a]) => (
          <path
            key={`${x}-${y}`}
            transform={`translate(${x} ${y}) rotate(${a})`}
            d="M0 0Q10 -16 26 -8Q24 10 8 12Q0 10 0 0Z"
            fill="#4f9a55"
            stroke="#1d4727"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}

export function FantasyBackdrop() {
  const tree = "M0 0L-46 0L-20 -70L-40 -70L-14 -140L-30 -140L0 -230L30 -140L14 -140L40 -70L20 -70L46 0Z";
  return (
    <div className="backdrop" aria-hidden>
      <svg className="woods" viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice">
        <g fill="#1c4a40">
          {[60, 190, 300, 420, 560, 690, 830, 960, 1090, 1220, 1350, 1470, 1570].map((x, i) => (
            <path key={x} d={tree} transform={`translate(${x} 500) scale(${1.25 + ((i * 7) % 5) * 0.12})`} />
          ))}
        </g>
        <g fill="#0d2a26">
          {[0, 110, 230, 340, 1230, 1360, 1480, 1600].map((x, i) => (
            <path key={x} d={tree} transform={`translate(${x} 510) scale(${1.5 + ((i * 5) % 4) * 0.2})`} />
          ))}
        </g>
      </svg>
      {Array.from({ length: 16 }, (_, i) => (
        <i
          key={i}
          className="firefly"
          style={{ left: `${(i * 37 + 5) % 100}%`, top: `${35 + ((i * 23) % 58)}%`, animationDelay: `${-i * 1.1}s` }}
        />
      ))}
    </div>
  );
}
