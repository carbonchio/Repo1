"use client";

import { useEffect, useRef } from "react";
import { FIGHTERS, POSES, drawFighter, mixPose } from "@/lib/fight/cast";

/** Più alto del palco: gli strumenti alzati sporgono sopra. */
const [W, H, STAGE_H] = [860, 400, 320];
const BEAT = 0.5;

const still = () =>
  document.documentElement.hasAttribute("data-still") || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Il gruppo sul palco: suona a tempo e salta mentre si sommano i voti. */
function drawBand(ctx: CanvasRenderingContext2D, t: number, running: boolean) {
  ctx.clearRect(0, 0, W, H);
  FIGHTERS.forEach((id, i) => {
    const phase = t / BEAT + i * 0.33;
    const beat = Math.abs(Math.sin(phase * Math.PI));
    const pose = running
      ? mixPose(POSES.stand, POSES.victory, i % 2 ? beat : 1 - beat)
      : mixPose(POSES.stand, POSES.guard, 0.3 + beat * 0.4);
    ctx.save();
    ctx.translate([220, 440, 650][i], H - STAGE_H + 268 - (running ? beat * 30 : 0));
    const size = running ? 0.5 : 0.68;
    ctx.scale(i === 2 ? -size : size, size);
    drawFighter(ctx, id, pose, {
      face: running ? "shout" : "smile",
      wind: t * 5 + i,
      drag: running ? 0.5 : 0.1,
      line: 6,
      theme: "anime",
    });
    ctx.restore();
  });
}

export function AnimeMachine({ running }: { running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const busy = useRef(running);
  useEffect(() => {
    busy.current = running;
  }, [running]);

  useEffect(() => {
    const surface = canvas.current!;
    const ctx = surface.getContext("2d")!;
    const ratio = 2;
    surface.width = W * ratio;
    surface.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let frame = 0;
    let last = 0;
    let t = 0;
    drawBand(ctx, 0, false);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return; // bastano 30 fotogrammi al secondo
      const step = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (still() || document.querySelector(".fight") || surface.getBoundingClientRect().bottom < 0) return;
      t += step;
      drawBand(ctx, t, busy.current);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={running ? "machine running" : "machine"} aria-hidden>
      <div className="stage">
        <span className="gear sunburst">
          <span className="turn" style={{ animationDuration: "40s" }}>
            <svg viewBox="-150 -150 300 300">
              {Array.from({ length: 18 }, (_, i) => (
                <path key={i} d="M0 0L-14 -150H14Z" fill="#ffe14a" transform={`rotate(${i * 20})`} />
              ))}
              <circle r="78" fill="#ff7fb2" stroke="#17131f" strokeWidth="4" />
            </svg>
          </span>
        </span>
        <svg className="pipes" viewBox={`0 0 ${W} ${STAGE_H}`}>
          <path d="M20 306L70 250H790L840 306Z" fill="#fff" stroke="#17131f" strokeWidth="5" strokeLinejoin="round" />
          <path d="M20 306H840V318H20Z" fill="#ff4f93" stroke="#17131f" strokeWidth="5" strokeLinejoin="round" />
          <path
            d="M190 250L160 306M430 250V306M670 250L700 306"
            stroke="#17131f"
            strokeOpacity="0.25"
            strokeWidth="3"
          />
          {[70, 730].map((x) => (
            <g key={x} className="speaker" stroke="#17131f" strokeWidth="4.5">
              <rect x={x} y="136" width="66" height="124" rx="8" fill="#6b5bd6" />
              <circle cx={x + 33} cy="168" r="15" fill="#fff" />
              <circle cx={x + 33} cy="217" r="24" fill="#fff" />
              <circle cx={x + 33} cy="217" r="9" fill="#17131f" />
            </g>
          ))}
        </svg>
        <canvas ref={canvas} className="band" />
        <span className="notes">
          {["♪", "♫", "★", "♬", "♪"].map((n, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.28}s` }}>
              {n}
            </i>
          ))}
        </span>
      </div>
    </div>
  );
}

const PETAL = "M0 0Q-9 -10 -3 -20L0 -16L3 -20Q9 -10 0 0Z";

function Blossom({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#17131f" strokeWidth="1.6">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={PETAL} transform={`rotate(${a})`} fill="#ffb3d1" />
      ))}
      <circle r="3.4" fill="#ffe14a" />
    </g>
  );
}

export function AnimeWindow() {
  return (
    <div className="porthole round" aria-hidden>
      <svg viewBox="0 0 520 520">
        <defs>
          <linearGradient id="day" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1f8ef5" />
            <stop offset="0.7" stopColor="#a5e2ff" />
            <stop offset="1" stopColor="#fff3d6" />
          </linearGradient>
          <clipPath id="day-circle">
            <circle cx="260" cy="260" r="206" />
          </clipPath>
        </defs>
        <g clipPath="url(#day-circle)">
          <rect width="520" height="520" fill="url(#day)" />
          <g className="cloud far">
            <path d="M250 330q-6-44 34-50q-4-52 48-54q14-46 62-32q50-10 56 40q44 4 40 50v60H250Z" fill="#fff" />
            <path d="M280 330q4-26 34-24q8-34 44-28q24-26 54-4q36-6 40 26l30 30Z" fill="#cdeaff" />
          </g>
          <path d="M40 390L176 214Q190 204 204 214L350 390Z" fill="#6a86d8" stroke="#17131f" strokeWidth="4" />
          <path
            d="M150 248L176 214Q190 204 204 214L232 248L216 262L204 246L190 268L176 248L164 264Z"
            fill="#fff"
            stroke="#17131f"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M40 520V390Q150 350 260 384Q380 414 480 372V520Z" fill="#6fd06b" stroke="#17131f" strokeWidth="4" />
          <path d="M40 520V440Q170 410 300 440Q400 460 480 430V520Z" fill="#46b26a" />
          <g className="airship">
            <path
              d="M120 372H392Q416 374 424 400V412H120Z"
              fill="#fff"
              stroke="#17131f"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M120 396H424V404H120Z" fill="#ff4f93" />
            {[136, 176, 216, 256, 296, 336].map((x) => (
              <rect
                key={x}
                x={x}
                y="379"
                width="28"
                height="13"
                rx="3"
                fill="#8fd6ff"
                stroke="#17131f"
                strokeWidth="3"
              />
            ))}
            <path d="M380 379H398Q408 382 412 392H380Z" fill="#8fd6ff" stroke="#17131f" strokeWidth="3" />
          </g>
          <path d="M40 414H480" stroke="#17131f" strokeWidth="6" />
          <path d="M80 414V500M170 414V500M260 414V500M350 414V500M440 414V500" stroke="#17131f" strokeWidth="6" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              className="petal"
              d={PETAL}
              fill="#ffb3d1"
              stroke="#17131f"
              strokeWidth="1.2"
              style={{
                translate: `${80 + ((i * 83) % 380)}px ${80 + ((i * 47) % 300)}px`,
                animationDelay: `${-i * 0.8}s`,
              }}
            />
          ))}
        </g>
        <circle cx="260" cy="260" r="212" fill="none" stroke="#17131f" strokeWidth="30" />
        <circle cx="260" cy="260" r="212" fill="none" stroke="#ffe14a" strokeWidth="19" />
        <path
          d="M20 96Q110 84 176 132Q230 160 282 142M110 98Q140 60 184 58M176 132Q178 172 214 190"
          fill="none"
          stroke="#17131f"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path
          d="M20 96Q110 84 176 132Q230 160 282 142M110 98Q140 60 184 58M176 132Q178 172 214 190"
          fill="none"
          stroke="#8a4b3b"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {[
          [60, 88, 1.5],
          [112, 74, 1.2],
          [150, 104, 1.6],
          [186, 58, 1.7],
          [206, 150, 1.3],
          [216, 192, 1.6],
          [250, 136, 1.2],
          [288, 144, 1.7],
          [98, 122, 1.1],
        ].map(([x, y, s]) => (
          <Blossom key={`${x}`} x={x} y={y} s={s} />
        ))}
      </svg>
    </div>
  );
}

export function AnimeBackdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <svg className="woods" viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice">
        <path
          transform="scale(1.14 1)"
          d="M-20 500V330q20-90 110-80q20-100 130-90q90-60 160 30q90-10 90 90q80 10 70 90q160-30 200 40q80-90 190-50q20-110 130-100q70-90 170-20q110-10 110 90q70 0 70 70q80 0 90 100Z"
          fill="#fff"
        />
        <path
          transform="scale(1.14 1)"
          d="M-20 500V400q60-60 140-20q60-80 160-30q90-30 120 50q80-20 120 40q180-40 300 0q90-70 200-20q70-90 180-40q110-40 160 40q80-10 120 40v40Z"
          fill="#d6f0ff"
        />
      </svg>
      {Array.from({ length: 14 }, (_, i) => (
        <svg
          key={i}
          className="falling"
          viewBox="-12 -22 24 24"
          style={{
            left: `${(i * 37 + 3) % 100}%`,
            animationDelay: `${-i * 1.3}s`,
            animationDuration: `${11 + (i % 5) * 2}s`,
          }}
        >
          <path d={PETAL} fill="#ff9cc5" />
        </svg>
      ))}
    </div>
  );
}
