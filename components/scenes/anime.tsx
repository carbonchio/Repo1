"use client";

import { useEffect, useRef } from "react";
import { POSES, drawFighter, mixPose, type FighterId } from "@/lib/fight/cast";

/** Più alto del quadro: gli strumenti alzati sporgono sopra. */
const [W, H, STAGE_H] = [860, 400, 320];
const BEAT = 0.6;
const BAND: [FighterId, number][] = [
  ["misterx", 118],
  ["chitarrista1", 268],
  ["cantante", 432],
  ["bassista", 592],
  ["chitarrista2", 748],
];

const still = () =>
  document.documentElement.hasAttribute("data-still") || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Il gruppo sul prato: suona a tempo e salta mentre si sommano i voti. */
function drawBand(ctx: CanvasRenderingContext2D, t: number, running: boolean) {
  ctx.clearRect(0, 0, W, H);
  BAND.forEach(([id, x], i) => {
    const phase = t / (running ? BEAT * 0.7 : BEAT * 1.6) + i * 0.33;
    const beat = Math.abs(Math.sin(phase * Math.PI));
    const pose = running
      ? mixPose(POSES.stand, POSES.victory, i % 2 ? beat : 1 - beat)
      : mixPose(POSES.stand, POSES.guard, 0.25 + beat * 0.3);
    ctx.save();
    ctx.translate(x, H - STAGE_H + 286);
    ctx.fillStyle = "rgb(30 60 25 / 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 8, 0, 0, 7);
    ctx.fill();
    ctx.translate(0, running ? beat * -24 : 0);
    const size = running ? 0.5 : 0.62;
    ctx.scale(i > 2 ? -size : size, size);
    drawFighter(ctx, id, pose, {
      face: running ? "shout" : "smile",
      wind: t * 3 + i,
      drag: running ? 0.5 : 0.2,
      line: 6,
      theme: "anime",
    });
    ctx.restore();
  });
}

const Landscape = () => (
  <>
    <i className="painted clouds" />
    <i className="painted hills" />
    <i className="painted meadow" />
  </>
);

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
        <div className="picture">
          <Landscape />
        </div>
        <canvas ref={canvas} className="band" />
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

/** Una finestra di campagna aperta sulla valle, con il gatto che dorme sul davanzale. */
export function AnimeWindow() {
  const pencil = { stroke: "#4a3327", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <div className="porthole" aria-hidden>
      <svg viewBox="0 0 520 520">
        <defs>
          <linearGradient id="valley-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3d8ecb" />
            <stop offset="0.6" stopColor="#a4d6e8" />
            <stop offset="0.8" stopColor="#f0f3dc" />
          </linearGradient>
          <linearGradient id="linen" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset="0.35" stopColor="#ece4cb" />
            <stop offset="0.5" stopColor="#fffdf2" />
            <stop offset="0.8" stopColor="#e6dcbf" />
            <stop offset="1" stopColor="#fffaf0" />
          </linearGradient>
          <clipPath id="valley">
            <path d="M84 440V60H436V440Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#valley)">
          <rect x="80" y="50" width="360" height="400" fill="url(#valley-sky)" />
          <g className="cloud far">
            <image href="/anime/clouds.webp" x="-420" y="30" width="900" height="338" />
          </g>
          <image href="/anime/hills.webp" x="-60" y="198" width="910" height="224" />
          <g className="airship">
            <g className="bob" {...pencil} strokeWidth="2">
              <path
                d="M250 150C222 150 212 122 220 106Q230 88 250 88Q270 88 280 106C288 122 278 150 250 150Z"
                fill="#d9604a"
              />
              <path d="M250 88Q236 100 238 124Q240 142 250 150Q260 142 262 124Q264 100 250 88Z" fill="#fff3d3" />
              <path d="M240 149L244 164M260 149L256 164" fill="none" />
              <path d="M242 164H258L256 176H244Z" fill="#a9814c" />
            </g>
          </g>
          <image href="/anime/meadow.webp" x="60" y="384" width="400" height="140" />
        </g>
        <path d="M84 440V60H436V440Z" fill="none" stroke="#4a3327" strokeWidth="26" />
        <path d="M84 440V60H436V440Z" fill="none" stroke="#a9794c" strokeWidth="20" />
        <path d="M78 436V54H440" fill="none" stroke="#c99b69" strokeWidth="4" />
        <path d="M260 66V104M260 66H94M260 66H426" fill="none" stroke="#c99b69" strokeWidth="0" />
        <path
          className="curtain"
          d="M80 44H196Q190 150 150 236Q134 280 138 330Q104 344 70 326Z"
          fill="url(#linen)"
          {...pencil}
        />
        <path
          className="curtain"
          d="M440 44H324Q332 150 372 232Q388 280 384 326Q418 342 450 322Z"
          fill="url(#linen)"
          {...pencil}
        />
        <path d="M54 44H466" stroke="#4a3327" strokeWidth="14" strokeLinecap="round" />
        <path d="M54 44H466" stroke="#7b5534" strokeWidth="8" strokeLinecap="round" />
        <path d="M36 436H484L496 470H24Z" fill="#c99b69" {...pencil} />
        <path d="M24 470H496V486H24Z" fill="#9a6d42" {...pencil} />
        <path d="M70 448H170M230 456H330M380 446H450" stroke="#a9794c" strokeWidth="3" strokeLinecap="round" />
        {/* Vaso di margherite */}
        <g {...pencil}>
          <path
            d="M104 398Q96 366 78 352M112 398Q114 356 108 334M120 398Q132 366 146 356"
            fill="none"
            stroke="#5b8f3a"
            strokeWidth="5"
          />
          <path
            d="M104 392Q84 392 76 378Q96 372 104 392ZM122 392Q142 390 150 376Q130 372 122 392Z"
            fill="#7fb04e"
            strokeWidth="2"
          />
          {[
            [76, 348],
            [108, 328],
            [148, 352],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse key={a} cy="-10" rx="6" ry="9" fill="#fffdf2" strokeWidth="1.6" transform={`rotate(${a})`} />
              ))}
              <circle r="6" fill="#f3c74f" strokeWidth="1.6" />
            </g>
          ))}
          <path d="M82 394H142L134 446H90Z" fill="#c8653f" />
          <path d="M78 390H146V404H78Z" fill="#d97d55" />
        </g>
        {/* Radiolina */}
        <g {...pencil}>
          <path d="M322 384L372 340" fill="none" />
          <rect x="206" y="384" width="124" height="66" rx="12" fill="#5f8f8a" />
          <circle cx="238" cy="417" r="21" fill="#f2e6c6" />
          <path d="M226 410H250M224 417H252M226 424H250" strokeWidth="2" />
          <rect x="270" y="396" width="48" height="18" rx="3" fill="#fff3d3" />
          <path d="M298 396V414" stroke="#c8452f" />
          <circle cx="282" cy="432" r="7" fill="#d9b878" />
          <circle cx="306" cy="432" r="7" fill="#d9b878" />
        </g>
        {/* Gatto addormentato */}
        <g className="cat" {...pencil}>
          <path d="M352 450Q344 408 392 404Q452 400 462 436Q464 450 452 450Z" fill="#e0a45c" />
          <path d="M452 450Q474 446 468 428Q490 446 468 458Q430 466 392 452Z" fill="#c98a42" />
          <path
            d="M404 405Q408 414 404 422M420 404Q425 414 421 424M436 408Q441 418 437 428"
            fill="none"
            stroke="#b5742e"
            strokeWidth="4"
          />
          <path d="M346 428L350 408L364 418H376L390 408L394 430Q392 450 370 450Q348 450 346 428Z" fill="#e8b06a" />
          <path
            d="M354 432Q359 436 364 432M376 432Q381 436 386 432M367 439L370 442L373 439"
            fill="none"
            strokeWidth="2.4"
          />
        </g>
      </svg>
    </div>
  );
}

export function AnimeBackdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <Landscape />
      {Array.from({ length: 12 }, (_, i) => (
        <svg
          key={i}
          className="falling"
          viewBox="-12 -12 24 24"
          style={{
            left: `${(i * 37 + 20) % 125}%`,
            animationDelay: `${-i * 1.9}s`,
            animationDuration: `${17 + (i % 5) * 3}s`,
          }}
        >
          <path
            d="M0 10V0M0 0L-8 -5M0 0L-4 -9M0 0V-10M0 0L4 -9M0 0L8 -5"
            stroke="#fffdf0"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}
