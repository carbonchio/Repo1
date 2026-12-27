"use client";

import { useEffect, useRef } from "react";
import { FIGHT_SECONDS, drawFight, type FightCast } from "@/lib/fight/show";

const SPEED = 1.08;

/** Il combattimento a schermo intero. Si chiude da solo alla fine, con "Salta" o con Esc. */
export function Fight({ cast, onEnd }: { cast: FightCast; onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });

  useEffect(() => {
    const [box, surface] = [dialog.current!, canvas.current!];
    const ctx = surface.getContext("2d")!;
    box.showModal();

    let frame = 0;
    let t = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Se la scheda resta nascosta il combattimento aspetta, invece di saltare avanti.
      t += Math.min(0.1, Math.max(0, now - last) / 1000) * SPEED;
      last = now;
      if (t >= FIGHT_SECONDS) return box.close();
      const ratio = Math.min(devicePixelRatio, 1.5);
      const [w, h] = [box.clientWidth, box.clientHeight];
      const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
      if (surface.width !== pw || surface.height !== ph) {
        surface.width = pw;
        surface.height = ph;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawFight(ctx, w, h, t, cast);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const close = () => end.current();
    box.addEventListener("close", close);
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("close", close);
      box.close();
    };
  }, [cast]);

  return (
    <dialog ref={dialog} className="fight" aria-label="Le canzoni si sfidano per il primo posto">
      <canvas ref={canvas} aria-hidden />
      <button type="button" onClick={() => dialog.current?.close()}>
        Salta
      </button>
    </dialog>
  );
}
